"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, error, id, ...props }, ref) => {
    const checkboxId = id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            aria-invalid={!!error}
            aria-describedby={error ? `${checkboxId}-error` : description ? `${checkboxId}-desc` : undefined}
            className={cn(
              "peer h-5 w-5 shrink-0 cursor-pointer appearance-none rounded border-2 transition-all duration-200",
              "bg-background-tertiary border-border",
              "checked:bg-accent checked:border-accent",
              "hover:border-accent/50",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-danger",
              className
            )}
            {...props}
          />
          <span
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
            aria-hidden="true"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="10 3 4.5 8.5 2 6" />
            </svg>
          </span>
        </div>
        {(label || description) && (
          <div className="flex flex-col gap-0.5">
            {label && (
              <label
                htmlFor={checkboxId}
                className={cn(
                  "text-sm cursor-pointer select-none",
                  error ? "text-danger" : "text-foreground"
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p
                id={`${checkboxId}-desc`}
                className="text-sm text-foreground-muted"
              >
                {description}
              </p>
            )}
          </div>
        )}
        {error && (
          <p
            id={`${checkboxId}-error`}
            className="sr-only"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
