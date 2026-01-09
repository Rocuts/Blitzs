"use client";

import { useState } from "react";
import { Button, Input, Card, Badge } from "@/components/ui";
import { StepProgress } from "@/components/ui/ProgressBar";
import { USER_ROLES, REGISTRATION_STEPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole, RegistrationData } from "@/types";

export default function RegisterPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<RegistrationData>({
    role: null,
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    organization: "",
    agreedToTerms: false,
  });

  const updateField = <K extends keyof RegistrationData>(
    field: K,
    value: RegistrationData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle registration
    console.log("Registration data:", formData);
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
          CapitalInvest
        </span>
      </div>

      {/* Progress */}
      <StepProgress
        currentStep={currentStep}
        totalSteps={3}
        steps={REGISTRATION_STEPS as unknown as { title: string }[]}
        className="mb-8"
      />

      <form onSubmit={handleSubmit}>
        {/* Step 1: Select Role */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-slide-up">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                Choose Your Role
              </h2>
              <p className="text-foreground-secondary">
                Select how you&apos;ll use the CapitalInvest platform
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
                    formData.role === role.value &&
                      "ring-2 ring-accent bg-accent/5"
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
                        {role.label}
                      </h3>
                      <p className="text-sm text-foreground-secondary mt-0.5">
                        {role.description}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        formData.role === role.value
                          ? "border-accent bg-accent"
                          : "border-border"
                      )}
                    >
                      {formData.role === role.value && (
                        <span className="material-symbols-outlined text-white text-[14px]">
                          check
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Button
              type="button"
              className="w-full"
              disabled={!formData.role}
              onClick={nextStep}
            >
              Continue
            </Button>
          </div>
        )}

        {/* Step 2: Account Details */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-slide-up">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                Create Your Account
              </h2>
              <p className="text-foreground-secondary">
                Enter your details to get started
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => updateField("firstName", e.target.value)}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => updateField("lastName", e.target.value)}
              />
            </div>

            <Input
              label="Work Email"
              type="email"
              placeholder="john@company.com"
              icon="mail"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Create a strong password"
              icon="lock"
              value={formData.password}
              onChange={(e) => updateField("password", e.target.value)}
              helperText="Min 8 characters with uppercase, lowercase, and number"
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              icon="lock"
              value={formData.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
            />

            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={formData.agreedToTerms}
                onChange={(e) => updateField("agreedToTerms", e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-border bg-background-tertiary checked:bg-accent"
              />
              <label htmlFor="terms" className="text-sm text-foreground-secondary">
                I agree to the{" "}
                <a href="#" className="text-accent hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-accent hover:underline">
                  Privacy Policy
                </a>
              </label>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={prevStep}>
                Back
              </Button>
              <Button
                type="button"
                className="flex-1"
                disabled={
                  !formData.email ||
                  !formData.password ||
                  !formData.firstName ||
                  !formData.agreedToTerms
                }
                onClick={nextStep}
              >
                Continue to Verification
              </Button>
            </div>

            {/* OAuth Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-light" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-4 text-sm text-foreground-muted">
                  Or continue with
                </span>
              </div>
            </div>

            {/* OAuth Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button type="button" variant="secondary">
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
              <Button type="button" variant="secondary">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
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
                Almost There!
              </h2>
              <p className="text-foreground-secondary">
                We&apos;ve sent a verification email to{" "}
                <span className="font-medium text-foreground">
                  {formData.email || "your email"}
                </span>
              </p>
            </div>

            <Card className="text-left">
              <h3 className="font-medium text-foreground mb-2">
                What&apos;s Next?
              </h3>
              <ul className="space-y-2 text-sm text-foreground-secondary">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    mail
                  </span>
                  Check your inbox for the verification link
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    verified_user
                  </span>
                  Complete identity verification (KYC)
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-accent text-[18px]">
                    rocket_launch
                  </span>
                  Start exploring investment opportunities
                </li>
              </ul>
            </Card>

            <div className="flex flex-col gap-3">
              <Button type="button" onClick={() => window.location.href = "/investor"}>
                Continue to Dashboard
              </Button>
              <Button type="button" variant="ghost">
                Resend Verification Email
              </Button>
            </div>

            <p className="text-sm text-foreground-muted">
              Need help?{" "}
              <a href="#" className="text-accent hover:underline">
                Contact Support
              </a>
            </p>
          </div>
        )}
      </form>

      {/* Login Link */}
      {currentStep < 3 && (
        <p className="text-center text-sm text-foreground-secondary mt-6">
          Already have an account?{" "}
          <a href="#" className="text-accent hover:underline font-medium">
            Sign in
          </a>
        </p>
      )}
    </div>
  );
}
