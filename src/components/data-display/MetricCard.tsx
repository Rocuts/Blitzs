"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    label?: string;
  };
  subtitle?: string;
  icon?: string;
  trend?: "up" | "down" | "neutral";
  variant?: "default" | "accent" | "success" | "warning";
  className?: string;
}

export function MetricCard({
  title,
  value,
  change,
  subtitle,
  icon,
  trend,
  variant = "default",
  className,
}: MetricCardProps) {
  const trendColor = trend === "up" ? "text-success" : trend === "down" ? "text-danger" : "text-foreground-muted";
  const trendIcon = trend === "up" ? "trending_up" : trend === "down" ? "trending_down" : "trending_flat";

  const variants = {
    default: "bg-background-secondary",
    accent: "bg-accent/10 border-accent/20",
    success: "bg-success/10 border-success/20",
    warning: "bg-warning/10 border-warning/20",
  };

  return (
    <Card className={cn(variants[variant], className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-foreground-secondary mb-1">{title}</p>
          <p className="text-2xl font-display font-bold text-foreground">
            {value}
          </p>
          {(change || subtitle) && (
            <div className="flex items-center gap-2 mt-2">
              {change && (
                <span className={cn("flex items-center gap-1 text-sm font-medium", trendColor)}>
                  <span className="material-symbols-outlined text-[16px]">
                    {trendIcon}
                  </span>
                  {change.value >= 0 ? "+" : ""}{change.value}%
                  {change.label && (
                    <span className="text-foreground-muted font-normal ml-1">
                      {change.label}
                    </span>
                  )}
                </span>
              )}
              {subtitle && !change && (
                <span className="text-sm text-foreground-muted">{subtitle}</span>
              )}
            </div>
          )}
        </div>
        {icon && (
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            variant === "default" && "bg-background-tertiary text-foreground-muted",
            variant === "accent" && "bg-accent/20 text-accent",
            variant === "success" && "bg-success/20 text-success",
            variant === "warning" && "bg-warning/20 text-warning"
          )}>
            <span className="material-symbols-outlined text-[20px]">{icon}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

// Reputation Score Card variant
interface ReputationCardProps {
  level: number;
  title: string;
  percentile: number;
  className?: string;
}

export function ReputationCard({ level, title, percentile, className }: ReputationCardProps) {
  const t = useTranslations("components");
  return (
    <Card className={cn("bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20", className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-foreground-secondary mb-1">{t("reputationScore")}</p>
          <p className="text-2xl font-display font-bold text-foreground">
            {t("level")} {level}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-medium text-amber-400">{title}</span>
            <span className="text-sm text-foreground-muted">• {t("top")} {percentile}%</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
          <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
        </div>
      </div>
    </Card>
  );
}

// Impact Metric Card variant
interface ImpactCardProps {
  value: number;
  unit: string;
  verified?: boolean;
  className?: string;
}

export function ImpactCard({ value, unit, verified = false, className }: ImpactCardProps) {
  const t = useTranslations("components");
  return (
    <Card className={cn("bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20", className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-foreground-secondary mb-1">{t("totalImpact")}</p>
          <p className="text-2xl font-display font-bold text-foreground">
            {value} {unit}
          </p>
          {verified && (
            <div className="flex items-center gap-1 mt-2">
              <span className="material-symbols-outlined text-success text-[16px]">verified</span>
              <span className="text-sm text-success">{t("verifiedOffset")}</span>
            </div>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
          <span className="material-symbols-outlined text-[20px]">eco</span>
        </div>
      </div>
    </Card>
  );
}
