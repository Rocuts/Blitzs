"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { NAVIGATION_ITEMS, SECONDARY_NAV } from "@/lib/constants";
import type { UserRole } from "@/types";
import { Avatar, ThemeToggle } from "@/components/ui";
import { useAuth } from "@/components/providers/AuthProvider";

interface SidebarProps {
  userRole: UserRole;
  userName?: string;
  userAvatar?: string;
  collapsed?: boolean;
  mobileOpen?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  onMobileClose?: () => void;
}

const SWIPE_THRESHOLD = 50;
const VELOCITY_THRESHOLD = 500;

export function Sidebar({
  userRole,
  userName = "User",
  userAvatar,
  collapsed = false,
  mobileOpen = false,
  onCollapse,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const t = useTranslations("nav");
  const tRoles = useTranslations("roles");
  const navItems = NAVIGATION_ITEMS[userRole];
  const reducedMotion = useReducedMotion();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Swipe gesture motion values
  const x = useMotionValue(0);
  const backdropOpacity = useTransform(x, [-288, 0], [0, 1]);

  const handleNavClick = () => {
    // Close mobile menu when navigating
    onMobileClose?.();
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  // Handle swipe to close on mobile
  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (
      info.offset.x < -SWIPE_THRESHOLD ||
      info.velocity.x < -VELOCITY_THRESHOLD
    ) {
      onMobileClose?.();
    }
    x.set(0);
  };

  // Edge swipe to open (detect swipe from left edge)
  useEffect(() => {
    if (mobileOpen || reducedMotion) return;

    let startX = 0;
    let startY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (startX > 30) return; // Only detect swipes from left edge

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = Math.abs(touch.clientY - startY);

      // Horizontal swipe detection
      if (deltaX > SWIPE_THRESHOLD && deltaY < 50) {
        // Open sidebar via callback - parent component manages state
        // This is handled by a global hook in the parent
      }
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [mobileOpen, reducedMotion]);

  const sidebarContent = (
    <>
      {/* Logo */}
      <div
        className={cn(
          "flex items-center h-16 px-4 border-b border-border-glass",
          collapsed ? "justify-center" : "gap-3"
        )}
      >
        <motion.div
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center shadow-accent"
          whileHover={reducedMotion ? undefined : { scale: 1.05 }}
          whileTap={reducedMotion ? undefined : { scale: 0.95 }}
        >
          <span
            className="material-symbols-outlined text-white text-[20px]"
            aria-hidden="true"
          >
            account_balance
          </span>
        </motion.div>
        {!collapsed && (
          <motion.span
            className="font-display font-bold text-lg text-foreground"
            initial={reducedMotion ? {} : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={SPRING_PRESETS.gentle}
          >
            BLITZS
          </motion.span>
        )}

        {/* Mobile close button */}
        <motion.button
          onClick={onMobileClose}
          className="lg:hidden ml-auto p-2 text-foreground-muted hover:text-foreground hover:bg-background-tertiary rounded-lg"
          aria-label="Close navigation menu"
          whileHover={reducedMotion ? undefined : { scale: 1.1 }}
          whileTap={reducedMotion ? undefined : { scale: 0.9 }}
        >
          <span className="material-symbols-outlined">close</span>
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2" aria-label="Main navigation">
        <ul className="space-y-1" role="list">
          {navItems.map((item, index) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const label = t(item.labelKey);

            return (
              <motion.li
                key={item.href}
                initial={reducedMotion ? {} : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: index * 0.05,
                  ...SPRING_PRESETS.gentle,
                }}
              >
                <Link
                  href={item.href}
                  onClick={handleNavClick}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                    "text-sm font-medium min-h-[44px]",
                    isActive
                      ? "bg-accent/10 text-accent"
                      : "text-foreground-secondary hover:text-foreground hover:bg-background-tertiary",
                    collapsed && "justify-center px-2 min-w-[44px]"
                  )}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  title={collapsed ? label : undefined}
                >
                  <motion.span
                    className="material-symbols-outlined icon-md"
                    aria-hidden="true"
                    whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                  >
                    {item.icon}
                  </motion.span>
                  {!collapsed && <span>{label}</span>}
                  {isActive && !collapsed && (
                    <motion.div
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-accent"
                      layoutId="activeIndicator"
                      transition={SPRING_PRESETS.snappy}
                    />
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>

        {/* Separator */}
        <div className="my-4 mx-2 divider" role="separator" />

        {/* Secondary Navigation */}
        <ul className="space-y-1" role="list">
          {SECONDARY_NAV.map((item, index) => {
            const isActive = pathname === item.href;
            const label = t(item.labelKey);

            return (
              <motion.li
                key={item.href}
                initial={reducedMotion ? {} : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: (navItems.length + index) * 0.05,
                  ...SPRING_PRESETS.gentle,
                }}
              >
                <Link
                  href={item.href}
                  onClick={handleNavClick}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                    "text-sm font-medium min-h-[44px]",
                    isActive
                      ? "bg-accent/10 text-accent"
                      : "text-foreground-secondary hover:text-foreground hover:bg-background-tertiary",
                    collapsed && "justify-center px-2 min-w-[44px]"
                  )}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  title={collapsed ? label : undefined}
                >
                  <motion.span
                    className="material-symbols-outlined icon-md"
                    aria-hidden="true"
                    whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                  >
                    {item.icon}
                  </motion.span>
                  {!collapsed && <span>{label}</span>}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* User Section */}
      <div className={cn("p-4 border-t border-border-glass", collapsed && "p-2")}>
        <div
          className={cn("flex items-center gap-3", collapsed && "justify-center")}
        >
          <Avatar
            name={userName}
            src={userAvatar}
            size={collapsed ? "sm" : "md"}
            status="online"
          />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {userName}
              </p>
              <p className="text-xs text-foreground-muted capitalize">
                {tRoles(userRole === "asset_manager" ? "assetManager" : userRole)}
              </p>
            </div>
          )}
          {!collapsed && (
            <div className="flex items-center gap-1">
              <ThemeToggle variant="icon" className="w-9 h-9" />
              <motion.button
                onClick={handleLogout}
                className="p-2 text-foreground-muted hover:text-foreground hover:bg-background-tertiary rounded-lg transition-colors"
                aria-label="Log out"
                whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.9 }}
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
              </motion.button>
            </div>
          )}
        </div>
        {collapsed && (
          <div className="mt-3 flex justify-center">
            <ThemeToggle variant="icon" className="w-9 h-9" />
          </div>
        )}
      </div>

      {/* Collapse Toggle - Desktop only */}
      <motion.button
        onClick={() => onCollapse?.(!collapsed)}
        className={cn(
          "absolute -right-3 top-20 w-7 h-7 rounded-full",
          "glass-strong border border-border-glass",
          "flex items-center justify-center",
          "text-foreground-muted hover:text-foreground transition-all",
          "shadow-glass hover:shadow-glass-hover",
          "hidden lg:flex"
        )}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        whileHover={reducedMotion ? undefined : { scale: 1.1 }}
        whileTap={reducedMotion ? undefined : { scale: 0.9 }}
      >
        <motion.span
          className="material-symbols-outlined text-[14px]"
          animate={{ rotate: collapsed ? 0 : 180 }}
          transition={SPRING_PRESETS.snappy}
        >
          chevron_right
        </motion.span>
      </motion.button>
    </>
  );

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={onMobileClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={reducedMotion ? undefined : { opacity: backdropOpacity }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen",
          "glass-panel border-r border-border-glass",
          "flex-col",
          "hidden lg:flex"
        )}
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        transition={SPRING_PRESETS.gentle}
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            ref={sidebarRef}
            className={cn(
              "fixed left-0 top-0 z-50 h-screen w-72",
              "glass-panel border-r border-border-glass",
              "flex flex-col",
              "lg:hidden"
            )}
            aria-label="Mobile navigation"
            initial={reducedMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={SPRING_PRESETS.gentle}
            drag={reducedMotion ? false : "x"}
            dragConstraints={{ left: -288, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            style={{ x }}
          >
            {/* Drag indicator */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1 h-16 rounded-full bg-foreground-muted/20" />
            {sidebarContent}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
