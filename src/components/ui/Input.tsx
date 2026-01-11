"use client";

import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: string;
  iconPosition?: "left" | "right";
  showPasswordToggle?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, iconPosition = "left", type, id, showPasswordToggle, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    // Determine if this is a password field that should show toggle
    const isPasswordField = type === "password";
    const shouldShowToggle = isPasswordField && showPasswordToggle !== false;
    const inputType = isPasswordField && showPassword ? "text" : type;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground mb-2"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && iconPosition === "left" && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]" aria-hidden="true">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            className={cn(
              "w-full h-11 px-4 rounded-lg bg-background-tertiary border border-border-light",
              "text-foreground placeholder:text-foreground-muted",
              "transition-all duration-200",
              "focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              icon && iconPosition === "left" && "pl-10",
              icon && iconPosition === "right" && !shouldShowToggle && "pr-10",
              shouldShowToggle && "pr-12",
              shouldShowToggle && icon && iconPosition === "right" && "pr-20",
              error && "border-danger focus:border-danger focus:ring-danger",
              className
            )}
            {...props}
          />
          {icon && iconPosition === "right" && !shouldShowToggle && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]" aria-hidden="true">
              {icon}
            </span>
          )}
          {shouldShowToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 p-1.5 rounded-md",
                "text-foreground-muted hover:text-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                "transition-colors",
                icon && iconPosition === "right" ? "right-10" : "right-2"
              )}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          )}
          {shouldShowToggle && icon && iconPosition === "right" && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]" aria-hidden="true">
              {icon}
            </span>
          )}
        </div>
        {(error || helperText) && (
          <p
            id={error ? `${inputId}-error` : `${inputId}-helper`}
            className={cn(
              "mt-1.5 text-sm",
              error ? "text-danger" : "text-foreground-muted"
            )}
            role={error ? "alert" : undefined}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
