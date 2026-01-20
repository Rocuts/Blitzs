"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS, buttonHover, buttonTap } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline" | "gradient" | "gradient-secondary" | "glass";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: string;
  iconPosition?: "left" | "right";
  children?: React.ReactNode;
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
    const reducedMotion = useReducedMotion();

    const baseStyles =
      "inline-flex items-center justify-center font-semibold focus-ring rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200";

    const variants = {
      primary: "bg-accent text-white hover:bg-accent-hover shadow-sm hover:shadow-md",
      secondary:
        "bg-background-elevated text-foreground border border-border-light hover:bg-background-tertiary hover:border-border shadow-sm",
      ghost:
        "text-foreground-secondary hover:text-foreground hover:bg-background-secondary/80",
      danger: "bg-danger text-white hover:bg-red-600 shadow-sm hover:shadow-danger",
      outline: "border-2 border-accent text-accent hover:bg-accent-muted",
      gradient: "btn-gradient text-white",
      "gradient-secondary": "btn-gradient-secondary text-white",
      glass: "glass text-foreground hover:shadow-glass-hover",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm gap-1.5",
      md: "h-11 px-5 text-sm gap-2",
      lg: "h-13 px-7 text-base gap-2.5",
    };

    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={isDisabled}
        aria-busy={loading}
        aria-disabled={isDisabled}
        whileHover={!isDisabled && !reducedMotion ? buttonHover : undefined}
        whileTap={!isDisabled && !reducedMotion ? buttonTap : undefined}
        transition={SPRING_PRESETS.snappy}
        {...props}
      >
        {loading && (
          <motion.span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            progress_activity
          </motion.span>
        )}
        {!loading && icon && iconPosition === "left" && (
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {children}
        {!loading && icon && iconPosition === "right" && (
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

export { Button };
