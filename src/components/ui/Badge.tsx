"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "outline";
  size?: "sm" | "md" | "lg";
  icon?: string;
  dot?: boolean;
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", size = "md", icon, dot, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center font-medium rounded-full";

    const variants = {
      default: "bg-background-tertiary text-foreground-secondary",
      success: "bg-success/10 text-success",
      warning: "bg-warning/10 text-warning",
      danger: "bg-danger/10 text-danger",
      info: "bg-accent/10 text-accent",
      outline: "border border-border text-foreground-secondary",
    };

    const sizes = {
      sm: "text-xs px-2 py-0.5 gap-1",
      md: "text-sm px-2.5 py-1 gap-1.5",
      lg: "text-sm px-3 py-1.5 gap-2",
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {dot && (
          <span
            aria-hidden="true"
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              variant === "success" && "bg-success",
              variant === "warning" && "bg-warning",
              variant === "danger" && "bg-danger",
              variant === "info" && "bg-accent",
              variant === "default" && "bg-foreground-muted",
              variant === "outline" && "bg-foreground-muted"
            )}
          />
        )}
        {icon && (
          <span aria-hidden="true" className="material-symbols-outlined text-[14px]">{icon}</span>
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
