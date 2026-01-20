"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  Avatar,
  Badge,
  ThemeToggle,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  useCommandPalette,
} from "@/components/ui";
import { useLanguage, useAuth } from "@/components/providers";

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
  const router = useRouter();
  const { locale, toggleLocale } = useLanguage();
  const { signOut } = useAuth();
  const { open: openCommandPalette } = useCommandPalette();
  const t = useTranslations("common");
  const tLang = useTranslations("language");
  const reducedMotion = useReducedMotion();

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-border-glass">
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
        <div className="flex items-center gap-2 ml-6">
          {/* Search / Command Palette */}
          <motion.button
            onClick={openCommandPalette}
            className="flex items-center gap-2 px-3 py-2 text-foreground-muted hover:text-foreground glass-subtle rounded-xl transition-all hover:shadow-sm"
            aria-label={t("search")}
            whileHover={reducedMotion ? undefined : { scale: 1.02 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          >
            <span className="material-symbols-outlined icon-md" aria-hidden="true">
              search
            </span>
            <kbd className="hidden md:flex items-center gap-0.5 px-2 py-1 text-xs text-foreground-muted bg-background-tertiary/60 rounded-lg border border-border-light">
              <span>⌘</span>
              <span>K</span>
            </kbd>
          </motion.button>

          {/* Notifications */}
          <motion.button
            className="relative p-2.5 text-foreground-muted hover:text-foreground hover:bg-background-secondary/80 rounded-xl transition-all touch-target flex items-center justify-center"
            aria-label={`${t("notifications")}${notificationCount > 0 ? ` (${t("unreadNotifications", { count: notificationCount })})` : ""}`}
            whileHover={reducedMotion ? undefined : { scale: 1.05 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
          >
            <span className="material-symbols-outlined icon-md" aria-hidden="true">
              notifications
            </span>
            {notificationCount > 0 && (
              <motion.span
                className="absolute top-0.5 right-0.5 w-5 h-5 text-[10px] font-bold rounded-full bg-gradient-to-br from-danger to-pink-500 text-white flex items-center justify-center shadow-danger"
                initial={reducedMotion ? {} : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={SPRING_PRESETS.bouncy}
              >
                {notificationCount > 9 ? "9+" : notificationCount}
              </motion.span>
            )}
          </motion.button>

          {/* Theme Toggle */}
          <ThemeToggle variant="icon" />

          {/* Language Toggle */}
          <motion.button
            onClick={toggleLocale}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-foreground-muted hover:text-foreground hover:bg-background-secondary/80 rounded-xl transition-all"
            aria-label={tLang("toggle")}
            title={tLang("toggle")}
            whileHover={reducedMotion ? undefined : { scale: 1.02 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              translate
            </span>
            <span className="uppercase">{locale === "en" ? "ES" : "EN"}</span>
          </motion.button>

          {/* User Menu */}
          <div className="pl-3 ml-1 border-l border-border-glass">
            <DropdownMenu
              trigger={
                <motion.div
                  className="flex items-center gap-3 px-3 py-2 rounded-xl glass-subtle hover:shadow-sm cursor-pointer transition-all"
                  whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                >
                  <Avatar name={userName} src={userAvatar} size="sm" />
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-semibold text-foreground">{userName}</p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-foreground-muted">
                    expand_more
                  </span>
                </motion.div>
              }
              position="bottom-end"
            >
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                icon="person"
                onClick={() => router.push("/settings")}
              >
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                icon="settings"
                onClick={() => router.push("/settings")}
              >
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                icon="help"
                onClick={() => router.push("/support")}
              >
                Help & Support
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                icon="logout"
                danger
                onClick={handleLogout}
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenu>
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
  const reducedMotion = useReducedMotion();

  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-start gap-4">
        {backHref && (
          <motion.a
            href={backHref}
            className="mt-1 p-2 text-foreground-muted hover:text-foreground hover:bg-background-secondary rounded-lg transition-colors"
            whileHover={reducedMotion ? undefined : { scale: 1.05, x: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </motion.a>
        )}
        <div>
          <div className="flex items-center gap-3">
            <motion.h1
              className="text-2xl font-display font-bold text-foreground"
              initial={reducedMotion ? {} : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PRESETS.gentle}
            >
              {title}
            </motion.h1>
            {badge && (
              <motion.div
                initial={reducedMotion ? {} : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, ...SPRING_PRESETS.snappy }}
              >
                <Badge variant={badge.variant || "default"}>
                  {badge.label}
                </Badge>
              </motion.div>
            )}
          </div>
          {subtitle && (
            <motion.p
              className="text-foreground-secondary mt-1"
              initial={reducedMotion ? {} : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      </div>
      {actions && (
        <motion.div
          className="flex items-center gap-3"
          initial={reducedMotion ? {} : { opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, ...SPRING_PRESETS.gentle }}
        >
          {actions}
        </motion.div>
      )}
    </div>
  );
}
