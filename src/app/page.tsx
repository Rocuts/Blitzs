"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { USER_ROLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export default function LandingPage() {
  const router = useRouter();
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
    <div className="min-h-screen bg-background flex">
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
            The Future of<br />
            <span className="text-accent">Investment Management</span>
          </h1>
          <p className="text-lg text-foreground-secondary max-w-md">
            AI-powered due diligence and blockchain traceability for institutional investors.
          </p>

          <div className="flex items-center gap-6 pt-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-success">verified</span>
              <span className="text-sm text-foreground-secondary">SEC Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-accent">shield</span>
              <span className="text-sm text-foreground-secondary">Bank-grade Security</span>
            </div>
          </div>
        </div>

        <div className="text-sm text-foreground-muted">
          Trusted by 500+ institutional investors worldwide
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
                Welcome to BLITZS
              </h2>
              <p className="text-foreground-secondary">
                Select your role to get started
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
                        {role.label}
                      </h3>
                      <p className="text-sm text-foreground-secondary mt-0.5">
                        {role.description}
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
                Sign In
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                disabled={!selectedRole}
                onClick={() => handleContinue("register")}
              >
                Create Account
              </Button>
            </div>

            <p className="text-center text-xs text-foreground-muted pt-4">
              By continuing, you agree to our{" "}
              <a href="/terms" className="text-accent hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className="text-accent hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
