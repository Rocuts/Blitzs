"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Input,
  Toggle,
  Badge,
  useToast,
} from "@/components/ui";
import { useAuth, useLanguage, type Locale } from "@/components/providers";
import { createClient } from "@/lib/supabase/client";
import {
  profileUpdateSchema,
  passwordChangeSchema,
  formatZodErrors,
} from "@/lib/validations";

export default function SettingsPage() {
  const { profile, refreshProfile } = useAuth();
  const { locale, setLocale } = useLanguage();
  const { success, error: showError, info } = useToast();
  const supabase = createClient();
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");

  // Profile state - initialized from auth profile
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    phone: "",
    bio: "",
  });

  // Sync profile data when auth profile loads
  useEffect(() => {
    if (profile) {
      setProfileData({
        firstName: profile.first_name || "",
        lastName: profile.last_name || "",
        email: profile.email || "",
        organization: profile.organization || "",
        phone: "",
        bio: "",
      });
    }
  }, [profile]);
  const [profileErrors, setProfileErrors] = useState<Record<string, string[]>>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string[]>>({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    investmentUpdates: true,
    proposalNotifications: true,
    marketingEmails: false,
  });

  // Security settings
  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    sessionTimeout: "30",
  });

  const handleProfileUpdate = async () => {
    const result = profileUpdateSchema.safeParse(profileData);

    if (!result.success) {
      setProfileErrors(formatZodErrors(result.error));
      const firstError = Object.values(formatZodErrors(result.error))[0]?.[0];
      if (firstError) showError(t("validationError"), firstError);
      return;
    }

    if (!profile?.id) {
      showError(tCommon("error"), t("userNotFound"));
      return;
    }

    setProfileErrors({});
    setIsSavingProfile(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: profileData.firstName,
          last_name: profileData.lastName,
          organization: profileData.organization,
        } as never)
        .eq("id", profile.id);

      if (error) throw error;

      await refreshProfile();
      success(t("profileUpdated"), t("profileUpdatedDesc"));
    } catch {
      showError(t("updateFailed"), t("tryAgain"));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async () => {
    const result = passwordChangeSchema.safeParse(passwordData);

    if (!result.success) {
      setPasswordErrors(formatZodErrors(result.error));
      const firstError = Object.values(formatZodErrors(result.error))[0]?.[0];
      if (firstError) showError(t("validationError"), firstError);
      return;
    }

    setPasswordErrors({});
    setIsChangingPassword(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      success(t("passwordChanged"), t("passwordChangedDesc"));
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch {
      showError(t("passwordChangeFailed"), t("tryAgain"));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const getProfileError = (field: string) => profileErrors[field]?.[0];
  const getPasswordError = (field: string) => passwordErrors[field]?.[0];

  const userName = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : "User";

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        subtitle={t("subtitle")}
        userName={userName}
        breadcrumbs={[{ label: t("title") }]}
      />

      <div className="p-6 max-w-4xl">
        <div className="space-y-6">
          {/* Profile Section */}
          <Card padding="lg">
            <CardHeader
              title={t("profile")}
              description={t("profileDesc")}
            />
            <CardContent className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={tAuth("firstName")}
                  value={profileData.firstName}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                  error={getProfileError("firstName")}
                />
                <Input
                  label={tAuth("lastName")}
                  value={profileData.lastName}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                  error={getProfileError("lastName")}
                />
              </div>

              <Input
                label={tAuth("email")}
                type="email"
                value={profileData.email}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, email: e.target.value }))
                }
                error={getProfileError("email")}
                icon="mail"
              />

              <Input
                label={tAuth("organization")}
                value={profileData.organization}
                onChange={(e) =>
                  setProfileData((prev) => ({
                    ...prev,
                    organization: e.target.value,
                  }))
                }
                placeholder="Company name"
                icon="business"
              />

              <Input
                label={tAuth("phone")}
                type="tel"
                value={profileData.phone}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, phone: e.target.value }))
                }
                error={getProfileError("phone")}
                placeholder="+1 (555) 000-0000"
                icon="phone"
              />

              <div className="flex justify-end">
                <Button
                  onClick={handleProfileUpdate}
                  loading={isSavingProfile}
                  icon="save"
                >
                  {t("saveChanges")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Password Section */}
          <Card padding="lg">
            <CardHeader
              title={t("password")}
              description={t("passwordDesc")}
            />
            <CardContent className="space-y-6 mt-4">
              <Input
                label={tAuth("currentPassword")}
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                error={getPasswordError("currentPassword")}
                icon="lock"
                autoComplete="current-password"
              />

              <Input
                label={tAuth("newPassword")}
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                error={getPasswordError("newPassword")}
                helperText={t("passwordHelper")}
                icon="lock"
                autoComplete="new-password"
              />

              <Input
                label={tAuth("confirmPassword")}
                type="password"
                value={passwordData.confirmNewPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({
                    ...prev,
                    confirmNewPassword: e.target.value,
                  }))
                }
                error={getPasswordError("confirmNewPassword")}
                icon="lock"
                autoComplete="new-password"
              />

              <div className="flex justify-end">
                <Button
                  onClick={handlePasswordChange}
                  loading={isChangingPassword}
                  variant="secondary"
                  icon="key"
                >
                  {t("changePassword")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card padding="lg">
            <CardHeader
              title={t("notifications")}
              description={t("notificationsDesc")}
            />
            <CardContent className="space-y-4 mt-4">
              <Toggle
                label={t("emailAlerts")}
                description={t("emailAlertsDesc")}
                checked={notifications.emailAlerts}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    emailAlerts: e.target.checked,
                  }))
                }
              />

              <Toggle
                label={t("investmentUpdates")}
                description={t("investmentUpdatesDesc")}
                checked={notifications.investmentUpdates}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    investmentUpdates: e.target.checked,
                  }))
                }
              />

              <Toggle
                label={t("proposalNotifications")}
                description={t("proposalNotificationsDesc")}
                checked={notifications.proposalNotifications}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    proposalNotifications: e.target.checked,
                  }))
                }
              />

              <Toggle
                label={t("marketingEmails")}
                description={t("marketingEmailsDesc")}
                checked={notifications.marketingEmails}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    marketingEmails: e.target.checked,
                  }))
                }
              />
            </CardContent>
          </Card>

          {/* Language & Region */}
          <Card padding="lg">
            <CardHeader
              title={t("language")}
              description={t("languageDesc")}
            />
            <CardContent className="mt-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background-tertiary">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-accent">
                      translate
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {t("displayLanguage")}
                    </p>
                    <p className="text-sm text-foreground-secondary">
                      {t("displayLanguageDesc")}
                    </p>
                  </div>
                </div>
                <select
                  value={locale}
                  onChange={(e) => {
                    setLocale(e.target.value as Locale);
                    success(t("languageChanged"), t("interfaceUpdated"));
                  }}
                  className="px-4 py-2 rounded-lg bg-background-secondary border border-border-light text-foreground text-sm min-w-[160px]"
                >
                  <option value="en">{t("english")}</option>
                  <option value="es">{t("spanish")}</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card padding="lg">
            <CardHeader
              title={t("security")}
              description={t("securityDesc")}
            />
            <CardContent className="space-y-6 mt-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background-tertiary">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-accent">
                      security
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {t("twoFactor")}
                    </p>
                    <p className="text-sm text-foreground-secondary">
                      {t("twoFactorDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {security.twoFactorEnabled ? (
                    <Badge variant="success" icon="check_circle">
                      {t("enabled")}
                    </Badge>
                  ) : (
                    <Badge variant="warning" icon="warning">
                      {t("disabled")}
                    </Badge>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSecurity((prev) => ({
                        ...prev,
                        twoFactorEnabled: !prev.twoFactorEnabled,
                      }));
                      if (!security.twoFactorEnabled) {
                        info(
                          t("twoFactor"),
                          t("twoFactorSetup")
                        );
                      }
                    }}
                  >
                    {security.twoFactorEnabled ? t("disable") : t("enable")}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-background-tertiary">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center">
                    <span className="material-symbols-outlined text-foreground-muted">
                      timer
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{t("sessionTimeout")}</p>
                    <p className="text-sm text-foreground-secondary">
                      {t("sessionTimeoutDesc")}
                    </p>
                  </div>
                </div>
                <select
                  value={security.sessionTimeout}
                  onChange={(e) =>
                    setSecurity((prev) => ({
                      ...prev,
                      sessionTimeout: e.target.value,
                    }))
                  }
                  className="px-3 py-2 rounded-lg bg-background-secondary border border-border-light text-foreground text-sm"
                >
                  <option value="15">15 {t("minutes")}</option>
                  <option value="30">30 {t("minutes")}</option>
                  <option value="60">1 {t("hour")}</option>
                  <option value="240">4 {t("hours")}</option>
                </select>
              </div>

              <div className="pt-4 border-t border-border-light">
                <h4 className="font-medium text-foreground mb-4">
                  {t("activeSessions")}
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-background-tertiary">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-foreground-muted">
                        computer
                      </span>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Chrome on MacOS
                        </p>
                        <p className="text-xs text-foreground-muted">
                          {t("currentSession")} • San Francisco, CA
                        </p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">
                      {tCommon("success")}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card padding="lg" className="border-danger/20">
            <CardHeader
              title={t("dangerZone")}
              description={t("dangerZoneDesc")}
            />
            <CardContent className="mt-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-danger/5 border border-danger/20">
                <div>
                  <p className="font-medium text-foreground">{t("deleteAccount")}</p>
                  <p className="text-sm text-foreground-secondary">
                    {t("deleteAccountDesc")}
                  </p>
                </div>
                <Button
                  variant="danger"
                  onClick={() =>
                    showError(
                      t("deleteAccount"),
                      t("deleteAccountMessage")
                    )
                  }
                >
                  {t("deleteAccount")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
