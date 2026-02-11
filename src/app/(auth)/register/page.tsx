"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button, Input, Card, Checkbox, useToast } from "@/components/ui";
import { StepProgress } from "@/components/ui/ProgressBar";
import { USER_ROLES, REGISTRATION_STEPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  registrationStep1Schema,
  registrationStep2Schema,
  formatZodErrors,
} from "@/lib/validations";
import { useAuth } from "@/components/providers/AuthProvider";
import { authApi } from "@/services";
import type { UserRole } from "@/types";

// Form field order for focus management
const FORM_FIELDS = ["firstName", "lastName", "email", "password", "confirmPassword", "agreedToTerms"] as const;

// LocalStorage key for form persistence
const STORAGE_KEY = "register_form_draft";

interface FormErrors {
  [key: string]: string[];
}

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUp } = useAuth();
  const { success, error: showError, info } = useToast();
  const t = useTranslations("register");
  const tAuth = useTranslations("auth");
  const tRoles = useTranslations("roles");
  const tCommon = useTranslations("common");
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  // Get role from URL params (passed from landing page)
  const roleFromUrl = searchParams.get("role") as UserRole | null;

  // Show error if redirected from failed auth callback (e.g., expired email link)
  const callbackError = searchParams.get("error");
  useEffect(() => {
    if (callbackError === "auth_error") {
      showError(t("verificationLinkFailed"), t("linkExpiredOrInvalid"));
    } else if (callbackError === "expired") {
      showError(t("verificationLinkFailed"), t("linkExpiredRegisterAgain"));
    }
  }, [callbackError]); // eslint-disable-line react-hooks/exhaustive-deps

  const [formData, setFormData] = useState({
    role: null as UserRole | null,
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    organization: "",
    agreedToTerms: false,
  });

  // Load saved form data from localStorage on mount, or use role from URL
  useEffect(() => {
    // If role is passed from URL, use it and skip to step 2
    if (roleFromUrl && USER_ROLES.some(r => r.value === roleFromUrl)) {
      setFormData((prev) => ({ ...prev, role: roleFromUrl }));
      setCurrentStep(2);
      return;
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({
          ...prev,
          ...parsed,
          password: "", // Never persist passwords
          confirmPassword: "",
        }));
        if (parsed.role) {
          setCurrentStep(2);
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [roleFromUrl]);

  // Save form data to localStorage on change (debounced)
  const saveToStorage = useCallback(() => {
    try {
      const toSave = {
        ...formData,
        password: undefined,
        confirmPassword: undefined,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore localStorage errors
    }
  }, [formData]);

  useEffect(() => {
    const timeout = setTimeout(saveToStorage, 500);
    return () => clearTimeout(timeout);
  }, [saveToStorage]);

  // Focus first error field
  const focusFirstError = useCallback((errorFields: FormErrors) => {
    const firstErrorField = FORM_FIELDS.find((field) => errorFields[field]);
    if (firstErrorField && formRef.current) {
      const input = formRef.current.querySelector<HTMLInputElement>(
        `[name="${firstErrorField}"], #${firstErrorField.toLowerCase().replace(/\s+/g, "-")}, #${firstErrorField}`
      );
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, []);

  const updateField = <K extends keyof typeof formData>(
    field: K,
    value: (typeof formData)[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user types
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateStep1 = (): boolean => {
    const result = registrationStep1Schema.safeParse({ role: formData.role });
    if (!result.success) {
      setErrors(formatZodErrors(result.error));
      showError(t("pleaseSelectRole"), t("chooseHowToUse"));
      return false;
    }
    setErrors({});
    return true;
  };

  const validateStep2 = (): boolean => {
    const result = registrationStep2Schema.safeParse({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      organization: formData.organization,
      agreedToTerms: formData.agreedToTerms,
    });

    if (!result.success) {
      const formattedErrors = formatZodErrors(result.error);
      setErrors(formattedErrors);
      const firstError = Object.values(formattedErrors)[0]?.[0];
      if (firstError) {
        showError(tAuth("validationError"), firstError);
      }
      // Focus the first field with an error
      setTimeout(() => focusFirstError(formattedErrors), 100);
      return false;
    }
    setErrors({});
    return true;
  };

  const nextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;

    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Synchronous guard to prevent duplicate submissions (state updates are async)
    if (submittingRef.current) return;

    if (!validateStep2()) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    info(t("creatingAccount"));

    try {
      // Use the AuthProvider's signUp method
      const { error } = await signUp(formData.email, formData.password, {
        first_name: formData.firstName,
        last_name: formData.lastName,
        role: formData.role!,
        organization: formData.organization || undefined,
      });

      if (error) {
        if (error.message.includes("already registered")) {
          setErrors({ email: [t("emailAlreadyRegistered")] });
        }
        showError(
          error.message || t("registrationFailed"),
          t("checkInfoTryAgain")
        );
      } else {
        success(t("accountCreated"), t("checkEmailVerify"));
        setCurrentStep(3);
      }
    } catch {
      showError(t("registrationFailed"), tAuth("unexpectedError"));
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    info(t("sendingVerificationEmail"));
    try {
      await authApi.sendVerificationEmail(formData.email);
      success(t("emailSent"), t("checkYourInbox"));
    } catch {
      showError(t("failedToSendEmail"), tCommon("retry"));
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

      {/* Progress */}
      <StepProgress
        currentStep={currentStep}
        totalSteps={3}
        steps={REGISTRATION_STEPS as unknown as { title: string }[]}
        className="mb-8"
      />

      <form ref={formRef} onSubmit={handleSubmit}>
        {/* Step 1: Select Role */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-slide-up">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                {t("chooseRole")}
              </h2>
              <p className="text-foreground-secondary">
                {t("selectPlatformUse")}
              </p>
            </div>

            <div className="space-y-3">
              {USER_ROLES.map((role) => {
                const roleKey = role.value === "asset_manager" ? "assetManager" : role.value;
                return (
                  <Card
                    key={role.value}
                    hover
                    padding="md"
                    className={cn(
                      "cursor-pointer transition-all",
                      formData.role === role.value &&
                        "ring-2 ring-accent bg-accent/5",
                      errors.role && "ring-1 ring-danger"
                    )}
                    onClick={() => updateField("role", role.value as UserRole)}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center",
                          formData.role === role.value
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
                          {tRoles(roleKey)}
                        </h3>
                        <p className="text-sm text-foreground-secondary mt-0.5">
                          {tRoles(`${roleKey}Desc`)}
                        </p>
                      </div>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                          formData.role === role.value
                            ? "border-accent bg-accent"
                            : "border-border"
                        )}
                        role="radio"
                        aria-checked={formData.role === role.value}
                        aria-label={tRoles(roleKey)}
                      >
                        {formData.role === role.value && (
                          <span className="material-symbols-outlined text-white text-[14px]">
                            check
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {errors.role && (
              <p className="text-sm text-danger flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">
                  error
                </span>
                {errors.role[0]}
              </p>
            )}

            <Button
              type="button"
              className="w-full"
              disabled={!formData.role}
              onClick={nextStep}
            >
              {t("continueBtn")}
            </Button>
          </div>
        )}

        {/* Step 2: Account Details */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-slide-up">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                {t("createYourAccount")}
              </h2>
              <p className="text-foreground-secondary">
                {t("enterDetails")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={tAuth("firstName")}
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => updateField("firstName", e.target.value)}
                error={getFieldError("firstName")}
                required
                aria-describedby={
                  getFieldError("firstName") ? "firstName-error" : undefined
                }
              />
              <Input
                label={tAuth("lastName")}
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => updateField("lastName", e.target.value)}
                error={getFieldError("lastName")}
                required
              />
            </div>

            <Input
              label={t("workEmail")}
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
              label={tAuth("password")}
              type="password"
              placeholder={t("createStrongPassword")}
              icon="lock"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              error={getFieldError("password")}
              helperText={t("passwordHelperText")}
              required
              autoComplete="new-password"
            />

            <Input
              label={tAuth("confirmPassword")}
              type="password"
              placeholder={tAuth("confirmPassword")}
              icon="lock"
              value={formData.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              error={getFieldError("confirmPassword")}
              required
              autoComplete="new-password"
            />

            <Checkbox
              id="agreedToTerms"
              checked={formData.agreedToTerms}
              onChange={(e) => updateField("agreedToTerms", e.target.checked)}
              error={getFieldError("agreedToTerms")}
              label={
                <>
                  {t("agreeToTerms")}{" "}
                  <a href="/terms" className="text-accent hover:underline">
                    {tAuth("termsOfService")}
                  </a>{" "}
                  {tCommon("and")}{" "}
                  <a href="/privacy" className="text-accent hover:underline">
                    {tAuth("privacyPolicy")}
                  </a>
                </>
              }
            />
            {errors.agreedToTerms && (
              <p
                id="terms-error"
                className="text-sm text-danger flex items-center gap-1"
                role="alert"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  error
                </span>
                {errors.agreedToTerms[0]}
              </p>
            )}

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={prevStep}>
                {tCommon("back")}
              </Button>
              <Button
                type="submit"
                className="flex-1"
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                {t("continueToVerification")}
              </Button>
            </div>

            {/* OAuth Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-light" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-4 text-sm text-foreground-muted">
                  {tAuth("orContinueWith")}
                </span>
              </div>
            </div>

            {/* OAuth Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => info(tAuth("oauthComingSoon"), tAuth("googleSignIn"))}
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
                onClick={() => info(tAuth("oauthComingSoon"), tAuth("linkedinSignIn"))}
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
          </div>
        )}

        {/* Step 3: Verification */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-slide-up text-center">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-success text-[40px]">
                check_circle
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                {t("almostThere")}
              </h2>
              <p className="text-foreground-secondary">
                {t("verificationEmailSent")}{" "}
                <span className="font-medium text-foreground">
                  {formData.email || tAuth("email")}
                </span>
              </p>
            </div>

            <Card className="text-left">
              <h3 className="font-medium text-foreground mb-2">
                {t("whatsNext")}
              </h3>
              <ul className="space-y-2 text-sm text-foreground-secondary">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    mail
                  </span>
                  {t("checkInbox")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    verified_user
                  </span>
                  {t("completeKyc")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    rocket_launch
                  </span>
                  {t("startExploring")}
                </li>
              </ul>
            </Card>

            <div className="flex flex-col gap-3">
              <Button
                type="button"
                onClick={() => router.push("/login")}
              >
                {tAuth("signIn")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleResendVerification}
              >
                {t("resendEmail")}
              </Button>
            </div>

            <p className="text-sm text-foreground-muted">
              {t("needHelp")}{" "}
              <a href="/support" className="text-accent hover:underline">
                {t("contactSupport")}
              </a>
            </p>
          </div>
        )}
      </form>

      {/* Login Link */}
      {currentStep < 3 && (
        <div className="mt-6 space-y-3">
          <p className="text-center text-sm text-foreground-secondary">
            {t("alreadyHaveAccount")}{" "}
            <Link
              href={formData.role ? `/login?role=${formData.role}` : "/login"}
              className="text-accent hover:underline font-medium"
            >
              {tAuth("signIn")}
            </Link>
          </p>
          <p className="text-center">
            <Link href="/" className="text-sm text-foreground-muted hover:text-foreground flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              {tAuth("backToRoles")}
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
