"use client";

import { forwardRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS, shake } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: string;
  iconPosition?: "left" | "right";
  showPasswordToggle?: boolean;
  floatingLabel?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      icon,
      iconPosition = "left",
      type,
      id,
      showPasswordToggle,
      floatingLabel = false,
      value,
      placeholder,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(!!value);
    const [shouldShake, setShouldShake] = useState(false);
    const reducedMotion = useReducedMotion();

    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    // Determine if this is a password field that should show toggle
    const isPasswordField = type === "password";
    const shouldShowToggle = isPasswordField && showPasswordToggle !== false;
    const inputType = isPasswordField && showPassword ? "text" : type;

    // Trigger shake animation when error changes
    useEffect(() => {
      if (error && !reducedMotion) {
        setShouldShake(true);
        const timer = setTimeout(() => setShouldShake(false), 400);
        return () => clearTimeout(timer);
      }
    }, [error, reducedMotion]);

    // Track if input has value for floating label
    useEffect(() => {
      setHasValue(!!value);
    }, [value]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setHasValue(!!e.target.value);
      onBlur?.(e);
    };

    const isLabelFloated = floatingLabel && (isFocused || hasValue);

    return (
      <div className="w-full">
        {/* Regular label (non-floating) */}
        {label && !floatingLabel && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground mb-2"
          >
            {label}
          </label>
        )}

        <motion.div
          className="relative"
          animate={shouldShake ? "shake" : "initial"}
          variants={shake}
        >
          {/* Floating label */}
          {label && floatingLabel && (
            <motion.label
              htmlFor={inputId}
              className={cn(
                "absolute left-4 pointer-events-none",
                "text-foreground-muted transition-colors",
                isFocused && "text-accent",
                error && "text-danger",
                icon && iconPosition === "left" && "left-10"
              )}
              initial={false}
              animate={{
                y: isLabelFloated ? -24 : 0,
                scale: isLabelFloated ? 0.85 : 1,
                x: isLabelFloated ? -4 : 0,
              }}
              transition={SPRING_PRESETS.snappy}
              style={{
                top: "50%",
                transform: "translateY(-50%)",
                originX: 0,
              }}
            >
              {label}
            </motion.label>
          )}

          {icon && iconPosition === "left" && (
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            value={value}
            aria-invalid={!!error}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            placeholder={floatingLabel ? "" : placeholder}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={cn(
              "w-full h-12 px-4 rounded-xl",
              "bg-background-elevated/80 backdrop-blur-sm",
              "border border-border-light shadow-sm",
              "text-foreground placeholder:text-foreground-muted",
              "transition-all duration-200",
              "focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 focus:shadow-md",
              "hover:border-border hover:shadow-sm",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              icon && iconPosition === "left" && "pl-11",
              icon && iconPosition === "right" && !shouldShowToggle && "pr-11",
              shouldShowToggle && "pr-12",
              shouldShowToggle && icon && iconPosition === "right" && "pr-20",
              error && "border-danger focus:border-danger focus:ring-danger/20",
              floatingLabel && "pt-2",
              className
            )}
            {...props}
          />

          {icon && iconPosition === "right" && !shouldShowToggle && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}

          {shouldShowToggle && (
            <motion.button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 p-1.5 rounded-md",
                "text-foreground-muted hover:text-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                icon && iconPosition === "right" ? "right-10" : "right-2"
              )}
              aria-label={showPassword ? "Hide password" : "Show password"}
              whileHover={!reducedMotion ? { scale: 1.1 } : undefined}
              whileTap={!reducedMotion ? { scale: 0.9 } : undefined}
              transition={SPRING_PRESETS.snappy}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </motion.button>
          )}

          {shouldShowToggle && icon && iconPosition === "right" && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
        </motion.div>

        {/* Error/Helper text with animation */}
        <AnimatePresence mode="wait">
          {(error || helperText) && (
            <motion.p
              key={error ? "error" : "helper"}
              id={error ? `${inputId}-error` : `${inputId}-helper`}
              className={cn(
                "mt-1.5 text-sm",
                error ? "text-danger" : "text-foreground-muted"
              )}
              role={error ? "alert" : undefined}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
            >
              {error || helperText}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
