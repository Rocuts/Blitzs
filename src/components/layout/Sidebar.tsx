"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS, SECONDARY_NAV } from "@/lib/constants";
import type { UserRole } from "@/types";
import { Avatar } from "@/components/ui";

interface SidebarProps {
  userRole: UserRole;
  userName?: string;
  userAvatar?: string;
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
}

export function Sidebar({
  userRole,
  userName = "User",
  userAvatar,
  collapsed = false,
  onCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const navItems = NAVIGATION_ITEMS[userRole];

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-background-secondary border-r border-border-light",
        "flex flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center h-16 px-4 border-b border-border-light",
        collapsed ? "justify-center" : "gap-3"
      )}>
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-[20px]">
            account_balance
          </span>
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-lg text-foreground">
            CapitalInvest
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                    "text-sm font-medium",
                    isActive
                      ? "bg-accent/10 text-accent"
                      : "text-foreground-secondary hover:text-foreground hover:bg-background-tertiary",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Separator */}
        <div className="my-4 border-t border-border-light" />

        {/* Secondary Navigation */}
        <ul className="space-y-1">
          {SECONDARY_NAV.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                    "text-sm font-medium",
                    isActive
                      ? "bg-accent/10 text-accent"
                      : "text-foreground-secondary hover:text-foreground hover:bg-background-tertiary",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Section */}
      <div className={cn(
        "p-4 border-t border-border-light",
        collapsed && "p-2"
      )}>
        <div className={cn(
          "flex items-center gap-3",
          collapsed && "justify-center"
        )}>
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
                {userRole.replace("_", " ")}
              </p>
            </div>
          )}
          {!collapsed && (
            <button className="text-foreground-muted hover:text-foreground transition-colors">
              <span className="material-symbols-outlined text-[20px]">
                logout
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => onCollapse?.(!collapsed)}
        className={cn(
          "absolute -right-3 top-20 w-6 h-6 rounded-full",
          "bg-background-secondary border border-border-light",
          "flex items-center justify-center",
          "text-foreground-muted hover:text-foreground transition-colors",
          "shadow-sm"
        )}
      >
        <span className="material-symbols-outlined text-[14px]">
          {collapsed ? "chevron_right" : "chevron_left"}
        </span>
      </button>
    </aside>
  );
}
