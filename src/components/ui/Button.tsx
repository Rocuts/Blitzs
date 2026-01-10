"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: string;
  iconPosition?: "left" | "right";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      iconPosition = "left",
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 focus-ring rounded-lg disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary: "bg-accent text-white hover:bg-accent-hover active:scale-[0.98]",
      secondary:
        "bg-background-secondary text-foreground border border-border hover:bg-background-tertiary active:scale-[0.98]",
      ghost: "text-foreground-secondary hover:text-foreground hover:bg-background-secondary",
      danger: "bg-danger text-white hover:bg-red-600 active:scale-[0.98]",
      outline:
        "border border-accent text-accent hover:bg-accent-muted active:scale-[0.98]",
    };

    const sizes = {
      sm: "h-8 px-3 text-sm gap-1.5",
      md: "h-10 px-4 text-sm gap-2",
      lg: "h-12 px-6 text-base gap-2",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        aria-busy={loading}
        aria-disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">
            progress_activity
          </span>
        )}
        {!loading && icon && iconPosition === "left" && (
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{icon}</span>
        )}
        {children}
        {!loading && icon && iconPosition === "right" && (
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{icon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
