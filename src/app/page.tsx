"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button, Card, ThemeToggle } from "@/components/ui";
import { useLanguage } from "@/components/providers";
import { USER_ROLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export default function LandingPage() {
  const router = useRouter();
  const t = useTranslations("landing");
  const tAuth = useTranslations("auth");
  const tRoles = useTranslations("roles");
  const tLang = useTranslations("language");
  const { locale, toggleLocale } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleContinue = (action: "login" | "register") => {
    if (!selectedRole) return;

    if (action === "login") {
      router.push(`/login?role=${selectedRole}`);
    } else {
      router.push(`/register?role=${selectedRole}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex relative">
      {/* Theme & Language Toggle - Fixed Position */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <ThemeToggle
          variant="icon"
          className="bg-background-secondary hover:bg-background-tertiary shadow-lg border border-border-light"
        />
        <button
          onClick={toggleLocale}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-foreground-muted hover:text-foreground bg-background-secondary hover:bg-background-tertiary rounded-lg transition-colors shadow-lg border border-border-light"
          aria-label={tLang("toggle")}
          title={tLang("toggle")}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">translate</span>
          <span className="uppercase font-semibold">{locale === "en" ? "ES" : "EN"}</span>
        </button>
      </div>

      {/* Left side - Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-accent/20 via-background-secondary to-background-tertiary p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[24px]">
              account_balance
            </span>
          </div>
          <span className="font-display font-bold text-xl text-foreground">
            BLITZS
          </span>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-display font-bold text-foreground leading-tight">
            {t("heroTitle")}<br />
            <span className="text-accent">{t("heroHighlight")}</span>
          </h1>
          <p className="text-lg text-foreground-secondary max-w-md">
            {t("heroSubtitle")}
          </p>

          <div className="flex items-center gap-6 pt-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-accent">shield</span>
              <span className="text-sm text-foreground-secondary">{t("bankGradeSecurity")}</span>
            </div>
          </div>
        </div>

        <div className="text-sm text-foreground-muted">
          {t("trustedBy")}
        </div>
      </div>

      {/* Right side - Role Selection */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[24px]">
                account_balance
              </span>
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              BLITZS
            </span>
          </div>

          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                {t("welcomeTitle")}
              </h2>
              <p className="text-foreground-secondary">
                {t("selectRolePrompt")}
              </p>
            </div>

            <div className="space-y-3">
              {USER_ROLES.map((role) => (
                <Card
                  key={role.value}
                  hover
                  padding="md"
                  className={cn(
                    "cursor-pointer transition-all",
                    selectedRole === role.value &&
                      "ring-2 ring-accent bg-accent/5"
                  )}
                  onClick={() => setSelectedRole(role.value as UserRole)}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        selectedRole === role.value
                          ? "bg-accent text-white"
                          : "bg-background-tertiary text-foreground-muted"
                      )}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {role.icon}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">
                        {tRoles(role.value === "asset_manager" ? "assetManager" : role.value)}
                      </h3>
                      <p className="text-sm text-foreground-secondary mt-0.5">
                        {tRoles(`${role.value === "asset_manager" ? "assetManager" : role.value}Desc`)}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        selectedRole === role.value
                          ? "border-accent bg-accent"
                          : "border-border"
                      )}
                      role="radio"
                      aria-checked={selectedRole === role.value}
                      aria-label={role.label}
                    >
                      {selectedRole === role.value && (
                        <span className="material-symbols-outlined text-white text-[14px]">
                          check
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4">
              <Button
                className="w-full"
                disabled={!selectedRole}
                onClick={() => handleContinue("login")}
              >
                {tAuth("signIn")}
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                disabled={!selectedRole}
                onClick={() => handleContinue("register")}
              >
                {tAuth("createAccount")}
              </Button>
            </div>

            <p className="text-center text-xs text-foreground-muted pt-4">
              {t("termsNotice")}{" "}
              <a href="/terms" className="text-accent hover:underline">
                {t("termsOfService")}
              </a>{" "}
              {" "}
              <a href="/privacy" className="text-accent hover:underline">
                {t("privacyPolicy")}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
