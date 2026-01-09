"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
}

const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className, label, description, size = "md", id, checked, onChange, disabled, ...props }, ref) => {
    const toggleId = id || label?.toLowerCase().replace(/\s+/g, "-");

    const sizes = {
      sm: {
        track: "w-8 h-4",
        thumb: "w-3 h-3",
        translate: "translate-x-4",
      },
      md: {
        track: "w-10 h-5",
        thumb: "w-4 h-4",
        translate: "translate-x-5",
      },
      lg: {
        track: "w-12 h-6",
        thumb: "w-5 h-5",
        translate: "translate-x-6",
      },
    };

    return (
      <div className={cn("flex items-start gap-3", className)}>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => !disabled && onChange?.({ target: { checked: !checked } } as React.ChangeEvent<HTMLInputElement>)}
          className={cn(
            "relative inline-flex flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200",
            sizes[size].track,
            checked ? "bg-accent" : "bg-background-tertiary border border-border-light",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 rounded-full bg-white shadow transition-transform duration-200",
              sizes[size].thumb,
              checked && sizes[size].translate
            )}
          />
        </button>
        <input
          ref={ref}
          type="checkbox"
          id={toggleId}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only"
          {...props}
        />
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={toggleId}
                className={cn(
                  "text-sm font-medium text-foreground cursor-pointer",
                  disabled && "cursor-not-allowed opacity-50"
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-sm text-foreground-muted mt-0.5">{description}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Toggle.displayName = "Toggle";

export { Toggle };
