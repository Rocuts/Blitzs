"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui";

interface AIAnalysisCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  variant?: "default" | "success" | "warning" | "accent";
  badge?: string;
  className?: string;
}

export function AIAnalysisCard({
  title,
  value,
  subtitle,
  icon,
  variant = "default",
  badge,
  className,
}: AIAnalysisCardProps) {
  const variants = {
    default: {
      bg: "bg-background-secondary",
      iconBg: "bg-background-tertiary",
      iconColor: "text-foreground-muted",
    },
    success: {
      bg: "bg-success/5 border-success/20",
      iconBg: "bg-success/10",
      iconColor: "text-success",
    },
    warning: {
      bg: "bg-warning/5 border-warning/20",
      iconBg: "bg-warning/10",
      iconColor: "text-warning",
    },
    accent: {
      bg: "bg-accent/5 border-accent/20",
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
    },
  };

  const { bg, iconBg, iconColor } = variants[variant];

  return (
    <Card className={cn(bg, className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-foreground-secondary mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold text-foreground">
              {value}
            </span>
            {badge && (
              <span className={cn(
                "text-xs font-medium px-2 py-0.5 rounded-full",
                variant === "success" && "bg-success/10 text-success",
                variant === "warning" && "bg-warning/10 text-warning",
                variant === "accent" && "bg-accent/10 text-accent",
                variant === "default" && "bg-background-tertiary text-foreground-muted"
              )}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-foreground-muted mt-1">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", iconBg)}>
            <span className={cn("material-symbols-outlined text-[20px]", iconColor)}>
              {icon}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}

// Tokenization Readiness Card
interface TokenizationReadinessCardProps {
  status: "high" | "medium" | "low";
  standard: string;
  description?: string;
  className?: string;
}

export function TokenizationReadinessCard({
  status,
  standard,
  description,
  className,
}: TokenizationReadinessCardProps) {
  const t = useTranslations("components");

  const statusConfig = {
    high: { label: t("riskHigh"), color: "text-success", bg: "bg-success/10" },
    medium: { label: t("riskModerate"), color: "text-warning", bg: "bg-warning/10" },
    low: { label: t("riskLow"), color: "text-danger", bg: "bg-danger/10" },
  };

  const { label, color } = statusConfig[status];

  return (
    <Card className={cn("bg-background-secondary", className)}>
      <p className="text-sm text-foreground-secondary mb-1">{t("tokenizationReadiness")}</p>
      <div className="flex items-baseline gap-2 mb-2">
        <span className={cn("text-2xl font-display font-bold", color)}>{label}</span>
      </div>
      <p className="text-sm text-foreground-muted">
        {t("fullyCompliantWith", { standard })}
      </p>
      {description && (
        <p className="text-xs text-foreground-muted mt-2">{description}</p>
      )}
    </Card>
  );
}

// Projected CAGR Card
interface ProjectedCAGRCardProps {
  value: number;
  years: number;
  signal: "strong_buy" | "buy" | "hold" | "sell";
  className?: string;
}

export function ProjectedCAGRCard({
  value,
  years,
  signal,
  className,
}: ProjectedCAGRCardProps) {
  const t = useTranslations("components");

  const signalConfig = {
    strong_buy: { label: t("strongBuySignal"), color: "text-success" },
    buy: { label: t("buySignal"), color: "text-success" },
    hold: { label: t("holdSignal"), color: "text-warning" },
    sell: { label: t("sellSignal"), color: "text-danger" },
  };

  const { label, color } = signalConfig[signal];

  return (
    <Card className={cn("bg-background-secondary", className)}>
      <p className="text-sm text-foreground-secondary mb-1">{t("projectedCagr", { years })}</p>
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-2xl font-display font-bold text-foreground">{value}%</span>
      </div>
      <p className={cn("text-sm font-medium", color)}>{label}</p>
    </Card>
  );
}
