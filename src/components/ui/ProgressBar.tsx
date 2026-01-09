"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "success" | "warning" | "danger" | "gradient";
  showLabel?: boolean;
  label?: string;
}

const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      className,
      value,
      max = 100,
      size = "md",
      variant = "default",
      showLabel = false,
      label,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const sizes = {
      sm: "h-1",
      md: "h-2",
      lg: "h-3",
    };

    const variants = {
      default: "bg-accent",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
      gradient: "bg-gradient-to-r from-accent to-purple-500",
    };

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        {(showLabel || label) && (
          <div className="flex items-center justify-between mb-2">
            {label && (
              <span className="text-sm font-medium text-foreground">{label}</span>
            )}
            {showLabel && (
              <span className="text-sm text-foreground-secondary">
                {Math.round(percentage)}%
              </span>
            )}
          </div>
        )}
        <div
          className={cn(
            "w-full rounded-full overflow-hidden bg-background-tertiary",
            sizes[size]
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              variants[variant]
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);

ProgressBar.displayName = "ProgressBar";

// Step Progress component for multi-step forms
export interface StepProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  currentStep: number;
  totalSteps: number;
  steps?: { title: string; description?: string }[];
}

const StepProgress = forwardRef<HTMLDivElement, StepProgressProps>(
  ({ className, currentStep, totalSteps, steps, ...props }, ref) => {
    const percentage = ((currentStep) / totalSteps) * 100;

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-foreground-secondary">
            Step {currentStep} of {totalSteps}
            {steps && steps[currentStep - 1] && `: ${steps[currentStep - 1].title}`}
          </span>
          <span className="text-sm font-medium text-accent">
            {Math.round(percentage)}%
          </span>
        </div>
        <div className="w-full h-1 rounded-full overflow-hidden bg-background-tertiary">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);

StepProgress.displayName = "StepProgress";

export { ProgressBar, StepProgress };
