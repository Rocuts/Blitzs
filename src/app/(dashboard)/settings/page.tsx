"use client";

import { useState } from "react";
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
import { currentUser } from "@/data";
import {
  profileUpdateSchema,
  passwordChangeSchema,
  formatZodErrors,
} from "@/lib/validations";

export default function SettingsPage() {
  const { success, error: showError, info } = useToast();

  // Profile state
  const [profileData, setProfileData] = useState({
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    email: currentUser.email,
    organization: currentUser.organization || "",
    phone: "",
    bio: "",
  });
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
      if (firstError) showError("Validation Error", firstError);
      return;
    }

    setProfileErrors({});
    setIsSavingProfile(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      success("Profile updated", "Your changes have been saved");
    } catch {
      showError("Update failed", "Please try again");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async () => {
    const result = passwordChangeSchema.safeParse(passwordData);

    if (!result.success) {
      setPasswordErrors(formatZodErrors(result.error));
      const firstError = Object.values(formatZodErrors(result.error))[0]?.[0];
      if (firstError) showError("Validation Error", firstError);
      return;
    }

    setPasswordErrors({});
    setIsChangingPassword(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      success("Password changed", "Your password has been updated");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch {
      showError("Password change failed", "Please try again");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const getProfileError = (field: string) => profileErrors[field]?.[0];
  const getPasswordError = (field: string) => passwordErrors[field]?.[0];

  return (
    <div className="min-h-screen">
      <Header
        title="Settings"
        subtitle="Manage your account and preferences"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        breadcrumbs={[{ label: "Settings" }]}
      />

      <div className="p-6 max-w-4xl">
        <div className="space-y-6">
          {/* Profile Section */}
          <Card padding="lg">
            <CardHeader
              title="Profile Information"
              description="Update your personal details"
            />
            <CardContent className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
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
                  label="Last Name"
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
                label="Email Address"
                type="email"
                value={profileData.email}
                onChange={(e) =>
                  setProfileData((prev) => ({ ...prev, email: e.target.value }))
                }
                error={getProfileError("email")}
                icon="mail"
              />

              <Input
                label="Organization"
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
                label="Phone Number"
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
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Password Section */}
          <Card padding="lg">
            <CardHeader
              title="Change Password"
              description="Update your password regularly for security"
            />
            <CardContent className="space-y-6 mt-4">
              <Input
                label="Current Password"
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
                label="New Password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                error={getPasswordError("newPassword")}
                helperText="Min 8 characters with uppercase, lowercase, and number"
                icon="lock"
                autoComplete="new-password"
              />

              <Input
                label="Confirm New Password"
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
                  Change Password
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card padding="lg">
            <CardHeader
              title="Notification Preferences"
              description="Choose what notifications you receive"
            />
            <CardContent className="space-y-4 mt-4">
              <Toggle
                label="Email Alerts"
                description="Receive important account alerts via email"
                checked={notifications.emailAlerts}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    emailAlerts: e.target.checked,
                  }))
                }
              />

              <Toggle
                label="Investment Updates"
                description="Get notified about your portfolio performance"
                checked={notifications.investmentUpdates}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    investmentUpdates: e.target.checked,
                  }))
                }
              />

              <Toggle
                label="Proposal Notifications"
                description="Receive updates on proposal reviews and approvals"
                checked={notifications.proposalNotifications}
                onChange={(e) =>
                  setNotifications((prev) => ({
                    ...prev,
                    proposalNotifications: e.target.checked,
                  }))
                }
              />

              <Toggle
                label="Marketing Emails"
                description="Receive news and promotional content"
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

          {/* Security Settings */}
          <Card padding="lg">
            <CardHeader
              title="Security"
              description="Manage your account security settings"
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
                      Two-Factor Authentication
                    </p>
                    <p className="text-sm text-foreground-secondary">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {security.twoFactorEnabled ? (
                    <Badge variant="success" icon="check_circle">
                      Enabled
                    </Badge>
                  ) : (
                    <Badge variant="warning" icon="warning">
                      Disabled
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
                          "2FA Setup",
                          "In production, this would open a setup flow"
                        );
                      }
                    }}
                  >
                    {security.twoFactorEnabled ? "Disable" : "Enable"}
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
                    <p className="font-medium text-foreground">Session Timeout</p>
                    <p className="text-sm text-foreground-secondary">
                      Automatically log out after inactivity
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
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="240">4 hours</option>
                </select>
              </div>

              <div className="pt-4 border-t border-border-light">
                <h4 className="font-medium text-foreground mb-4">
                  Active Sessions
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
                          Current session • San Francisco, CA
                        </p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">
                      Active
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card padding="lg" className="border-danger/20">
            <CardHeader
              title="Danger Zone"
              description="Irreversible account actions"
            />
            <CardContent className="mt-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-danger/5 border border-danger/20">
                <div>
                  <p className="font-medium text-foreground">Delete Account</p>
                  <p className="text-sm text-foreground-secondary">
                    Permanently delete your account and all associated data
                  </p>
                </div>
                <Button
                  variant="danger"
                  onClick={() =>
                    showError(
                      "Account deletion",
                      "Please contact support to delete your account"
                    )
                  }
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
