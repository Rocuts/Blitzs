"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Avatar, Button, Badge } from "@/components/ui";
import { useLanguage } from "@/components/providers";

interface HeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  userName?: string;
  userAvatar?: string;
  notificationCount?: number;
}

export function Header({
  title,
  subtitle,
  breadcrumbs,
  actions,
  userName = "User",
  userAvatar,
  notificationCount = 0,
}: HeaderProps) {
  const { locale, toggleLocale } = useLanguage();
  const t = useTranslations("common");
  const tLang = useTranslations("language");

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border-light">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Left section - Title & Breadcrumbs */}
        <div className="flex-1">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="flex items-center gap-2 text-sm mb-1">
              {breadcrumbs.map((crumb, index) => (
                <span key={index} className="flex items-center gap-2">
                  {index > 0 && (
                    <span className="text-foreground-muted">/</span>
                  )}
                  {crumb.href ? (
                    <a
                      href={crumb.href}
                      className="text-foreground-muted hover:text-foreground transition-colors"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className="text-foreground-secondary">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-display font-semibold text-foreground">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-foreground-secondary">{subtitle}</p>
              )}
            </div>
          </div>
        </div>

        {/* Center section - Actions */}
        {actions && (
          <div className="flex items-center gap-3">
            {actions}
          </div>
        )}

        {/* Right section - User & Notifications */}
        <div className="flex items-center gap-4 ml-6">
          {/* Search */}
          <button
            className="p-2 text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors touch-target flex items-center justify-center"
            aria-label={t("search")}
          >
            <span className="material-symbols-outlined icon-md" aria-hidden="true">search</span>
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors touch-target flex items-center justify-center"
            aria-label={`${t("notifications")}${notificationCount > 0 ? ` (${t("unreadNotifications", { count: notificationCount })})` : ""}`}
          >
            <span className="material-symbols-outlined icon-md" aria-hidden="true">notifications</span>
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold rounded-full bg-danger text-white flex items-center justify-center">
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            )}
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLocale}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            aria-label={tLang("toggle")}
            title={tLang("toggle")}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">translate</span>
            <span className="uppercase">{locale === "en" ? "ES" : "EN"}</span>
          </button>

          {/* User Menu */}
          <div className="flex items-center gap-3 pl-4 border-l border-border-light">
            <Avatar name={userName} src={userAvatar} size="sm" />
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-foreground">{userName}</p>
            </div>
            <button className="text-foreground-muted hover:text-foreground transition-colors">
              <span className="material-symbols-outlined text-[18px]">
                expand_more
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// Page Header component for inside pages
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: { label: string; variant?: "default" | "success" | "warning" | "danger" };
  actions?: React.ReactNode;
  backHref?: string;
}

export function PageHeader({
  title,
  subtitle,
  badge,
  actions,
  backHref,
}: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-start gap-4">
        {backHref && (
          <a
            href={backHref}
            className="mt-1 p-2 text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </a>
        )}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold text-foreground">
              {title}
            </h1>
            {badge && (
              <Badge variant={badge.variant || "default"}>
                {badge.label}
              </Badge>
            )}
          </div>
          {subtitle && (
            <p className="text-foreground-secondary mt-1">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}
