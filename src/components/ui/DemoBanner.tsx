"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface DemoBannerProps {
  variant?: "inline" | "banner";
  className?: string;
}

/**
 * DemoBanner component to indicate simulated/demo data
 * Use "inline" for small indicators next to specific elements (e.g., transaction hashes)
 * Use "banner" for page-level warnings about demo mode
 */
export function DemoBanner({ variant = "banner", className }: DemoBannerProps) {
  const t = useTranslations("components");
  if (variant === "inline") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
          "bg-warning/10 text-warning border border-warning/20",
          className
        )}
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[12px]">
          science
        </span>
        {t("demoBannerInline")}
      </span>
    );
  }

  return (
    <div
      role="alert"
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg",
        "bg-warning/10 border border-warning/20",
        className
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-warning text-[20px]">
        info
      </span>
      <div>
        <p className="text-sm font-medium text-warning">{t("demoBannerTitle")}</p>
        <p className="text-xs text-foreground-secondary">
          {t("demoBannerDesc")}
        </p>
      </div>
    </div>
  );
}
