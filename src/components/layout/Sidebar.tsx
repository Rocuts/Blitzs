"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS, SECONDARY_NAV } from "@/lib/constants";
import type { UserRole } from "@/types";
import { Avatar } from "@/components/ui";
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

  const handleNavClick = () => {
    // Close mobile menu when navigating
    onMobileClose?.();
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div
        className={cn(
          "flex items-center h-16 px-4 border-b border-border-light",
          collapsed ? "justify-center" : "gap-3"
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
          <span
            className="material-symbols-outlined text-white text-[20px]"
            aria-hidden="true"
          >
            account_balance
          </span>
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-lg text-foreground">
            BLITZS
          </span>
        )}

        {/* Mobile close button */}
        <button
          onClick={onMobileClose}
          className="lg:hidden ml-auto text-foreground-muted hover:text-foreground"
          aria-label="Close navigation menu"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2" aria-label="Main navigation">
        <ul className="space-y-1" role="list">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const label = t(item.labelKey);

            return (
              <li key={item.href}>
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
                  <span
                    className="material-symbols-outlined icon-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span>{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Separator */}
        <div className="my-4 border-t border-border-light" role="separator" />

        {/* Secondary Navigation */}
        <ul className="space-y-1" role="list">
          {SECONDARY_NAV.map((item) => {
            const isActive = pathname === item.href;
            const label = t(item.labelKey);

            return (
              <li key={item.href}>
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
                  <span
                    className="material-symbols-outlined icon-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span>{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Section */}
      <div className={cn("p-4 border-t border-border-light", collapsed && "p-2")}>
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
            <button
              onClick={handleLogout}
              className="text-foreground-muted hover:text-foreground transition-colors"
              aria-label="Log out"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapse Toggle - Desktop only */}
      <button
        onClick={() => onCollapse?.(!collapsed)}
        className={cn(
          "absolute -right-3 top-20 w-6 h-6 rounded-full",
          "bg-background-secondary border border-border-light",
          "flex items-center justify-center",
          "text-foreground-muted hover:text-foreground transition-colors",
          "shadow-sm",
          "hidden lg:flex"
        )}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <span className="material-symbols-outlined text-[14px]">
          {collapsed ? "chevron_right" : "chevron_left"}
        </span>
      </button>
    </>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen bg-background-secondary border-r border-border-light",
          "flex-col transition-all duration-300",
          "hidden lg:flex",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-72 bg-background-secondary border-r border-border-light",
          "flex flex-col transition-transform duration-300 ease-in-out",
          "lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Mobile navigation"
      >
        {sidebarContent}
      </aside>
    </>
  );
}
