"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { RiskLevel, RiskFactor as AIRiskFactor } from "@/types";

interface RiskIndicatorProps {
  level: RiskLevel;
  label?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function RiskIndicator({
  level,
  label,
  description,
  size = "md",
  showLabel = true,
  className,
}: RiskIndicatorProps) {
  const t = useTranslations("components");

  const config = {
    low: {
      color: "bg-success",
      textColor: "text-success",
      bgColor: "bg-success/10",
      label: label || t("riskLow"),
      icon: "check_circle",
      ariaLabel: t("riskLowAria"),
    },
    moderate: {
      color: "bg-warning",
      textColor: "text-warning",
      bgColor: "bg-warning/10",
      label: label || t("riskModerate"),
      icon: "warning",
      ariaLabel: t("riskModerateAria"),
    },
    high: {
      color: "bg-danger",
      textColor: "text-danger",
      bgColor: "bg-danger/10",
      label: label || t("riskHigh"),
      icon: "error",
      ariaLabel: t("riskHighAria"),
    },
  };

  const sizeConfig = {
    sm: {
      dot: "w-2 h-2",
      text: "text-xs",
      padding: "px-2 py-1",
    },
    md: {
      dot: "w-2.5 h-2.5",
      text: "text-sm",
      padding: "px-3 py-1.5",
    },
    lg: {
      dot: "w-3 h-3",
      text: "text-base",
      padding: "px-4 py-2",
    },
  };

  const { color, textColor, bgColor, label: displayLabel, icon, ariaLabel } = config[level];
  const { dot, text, padding } = sizeConfig[size];

  if (!showLabel) {
    return (
      <span
        className={cn("inline-flex items-center justify-center rounded-full", dot, color, className)}
        role="img"
        aria-label={ariaLabel}
        title={ariaLabel}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-1", className)} role="status" aria-label={t("riskLevelAria", { level: displayLabel })}>
      <div className={cn("inline-flex items-center gap-2 rounded-full", bgColor, padding, "w-fit")}>
        <span className={cn("material-symbols-outlined", text, textColor)} aria-hidden="true">
          {icon}
        </span>
        <span className={cn("font-medium", text, textColor)}>{displayLabel}</span>
      </div>
      {description && (
        <p className="text-sm text-foreground-muted">{description}</p>
      )}
    </div>
  );
}

// Risk Summary component for displaying multiple risk factors

interface RiskSummaryProps {
  factors: AIRiskFactor[];
  className?: string;
}

export function RiskSummary({ factors, className }: RiskSummaryProps) {
  const t = useTranslations("components");

  const severityLabels: Record<string, string> = {
    low: t("riskLow"),
    moderate: t("riskModerate"),
    high: t("riskHigh"),
  };

  return (
    <div className={cn("space-y-4", className)}>
      <h4 className="text-sm font-medium text-foreground">{t("preliminaryRiskAnalysis")}</h4>
      <div className="space-y-3">
        {factors.map((factor) => (
          <div key={`${factor.category}-${factor.severity}`} className="flex items-start gap-3">
            <RiskIndicator level={factor.severity} size="sm" showLabel={false} className="mt-1.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">{factor.category}:</span>
                <span className={cn(
                  "text-sm font-medium",
                  factor.severity === "low" && "text-success",
                  factor.severity === "moderate" && "text-warning",
                  factor.severity === "high" && "text-danger"
                )}>
                  {severityLabels[factor.severity] || factor.severity}
                </span>
              </div>
              {factor.description && (
                <p className="text-sm text-foreground-muted mt-0.5">{factor.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
