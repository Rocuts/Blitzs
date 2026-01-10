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
  steps?: { id?: number; title: string; description?: string }[];
  vertical?: boolean;
}

const StepProgress = forwardRef<HTMLDivElement, StepProgressProps>(
  ({ className, currentStep, totalSteps, steps, vertical = false, ...props }, ref) => {
    const percentage = ((currentStep) / totalSteps) * 100;

    if (vertical && steps) {
      return (
        <div ref={ref} className={cn("w-full", className)} {...props}>
          <div className="space-y-4">
            {steps.map((step, index) => {
              const stepNum = index + 1;
              const isCompleted = stepNum < currentStep;
              const isCurrent = stepNum === currentStep;

              return (
                <div key={step.id ?? index} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors",
                        isCompleted
                          ? "bg-success border-success text-white"
                          : isCurrent
                          ? "bg-accent border-accent text-white"
                          : "bg-background-tertiary border-border-light text-foreground-muted"
                      )}
                    >
                      {isCompleted ? (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      ) : (
                        stepNum
                      )}
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={cn(
                          "w-0.5 h-8 mt-1 transition-colors",
                          isCompleted ? "bg-success" : "bg-border-light"
                        )}
                      />
                    )}
                  </div>
                  <div className="flex-1 pt-1">
                    <p
                      className={cn(
                        "text-sm font-medium",
                        isCurrent || isCompleted ? "text-foreground" : "text-foreground-muted"
                      )}
                    >
                      {step.title}
                    </p>
                    {step.description && (
                      <p className="text-xs text-foreground-muted mt-0.5">{step.description}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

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
