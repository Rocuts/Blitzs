"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button, Input, useToast } from "@/components/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { loginSchema, formatZodErrors } from "@/lib/validations";

interface FormErrors {
  [key: string]: string[];
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, profile } = useAuth();
  const { success, error: showError, info, warning } = useToast();
  const t = useTranslations("auth");
  const tRoles = useTranslations("roles");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Get role from URL params (passed from landing page)
  const selectedRole = searchParams.get("role");

  // Helper to get dashboard path based on role
  const getDashboardPath = (role: string): string => {
    const paths: Record<string, string> = {
      investor: "/investor",
      asset_manager: "/manager",
      committee: "/committee",
      auditor: "/auditor",
    };
    return paths[role] || "/investor";
  };

  // Show error if redirected from failed auth callback
  const callbackError = searchParams.get("error");
  useEffect(() => {
    if (callbackError === "expired") {
      showError(t("signInFailed"), t("sessionExpiredPleaseLogin"));
    } else if (callbackError === "auth_error") {
      showError(t("signInFailed"), t("sessionExpiredPleaseLogin"));
    }
  }, [callbackError]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      const formattedErrors = formatZodErrors(result.error);
      setErrors(formattedErrors);
      const firstError = Object.values(formattedErrors)[0]?.[0];
      if (firstError) {
        showError(t("validationError"), firstError);
      }
      return;
    }

    setIsSubmitting(true);
    info(t("signingIn"));

    try {
      const { error, profile: freshProfile } = await signIn(formData.email, formData.password);

      if (error) {
        // Handle specific Supabase error for unconfirmed email
        const msg = error.message?.toLowerCase() || "";
        if (msg.includes("email not confirmed") || msg.includes("not confirmed")) {
          warning(t("emailNotConfirmed"), t("pleaseCheckEmailFirst"));
          setErrors({ email: [t("emailNotConfirmed")] });
        } else {
          showError(t("signInFailed"), t("invalidCredentials"));
          setErrors({ password: [t("invalidCredentials")] });
        }
      } else {
        success(t("welcomeBack"), t("welcomeBackMsg"));
        // Use freshly fetched profile role to avoid stale closure issue
        const userRole = freshProfile?.role || profile?.role || selectedRole || "investor";
        router.push(getDashboardPath(userRole));
      }
    } catch {
      showError(t("signInFailed"), t("unexpectedError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldError = (field: string): string | undefined => {
    return errors[field]?.[0];
  };

  return (
    <div className="animate-fade-in">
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

      <div className="space-y-6 animate-slide-up">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            {t("welcomeBack")}
          </h2>
          <p className="text-foreground-secondary">
            {t("signInToAccount")} {selectedRole ? `(${tRoles(selectedRole === "asset_manager" ? "assetManager" : selectedRole)})` : ""}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("email")}
            type="email"
            placeholder="john@company.com"
            icon="mail"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            error={getFieldError("email")}
            required
            autoComplete="email"
          />

          <Input
            label={t("password")}
            type="password"
            placeholder="••••••••"
            icon="lock"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            error={getFieldError("password")}
            required
            autoComplete="current-password"
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent cursor-pointer"
              />
              <span className="text-sm text-foreground-secondary">{t("rememberMe")}</span>
            </label>
            <a href="/forgot-password" className="text-sm text-accent hover:underline">
              {t("forgotPassword")}
            </a>
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {t("signIn")}
          </Button>
        </form>

        {/* OAuth Divider */}
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border-light" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-4 text-sm text-foreground-muted">
              {t("orContinueWith")}
            </span>
          </div>
        </div>

        {/* OAuth Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => info(t("oauthComingSoon"), t("googleSignIn"))}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => info(t("oauthComingSoon"), t("linkedinSignIn"))}
          >
            <svg
              className="w-5 h-5 mr-2"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            LinkedIn
          </Button>
        </div>

        {/* Register Link */}
        <p className="text-center text-sm text-foreground-secondary">
          {t("noAccount")}{" "}
          <Link
            href={selectedRole ? `/register?role=${selectedRole}` : "/register"}
            className="text-accent hover:underline font-medium"
          >
            {t("createAccount")}
          </Link>
        </p>

        {/* Back to role selection */}
        <p className="text-center">
          <Link href="/" className="text-sm text-foreground-muted hover:text-foreground flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            {t("backToRoles")}
          </Link>
        </p>
      </div>
    </div>
  );
}
