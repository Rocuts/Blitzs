"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout";
import { cn } from "@/lib/utils";
import { currentUser } from "@/data";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 h-16 bg-background-secondary border-b border-border-light flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 text-foreground-secondary hover:text-foreground transition-colors"
            aria-label="Open navigation menu"
          >
            <span className="material-symbols-outlined text-[24px]">menu</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <span
                className="material-symbols-outlined text-white text-[16px]"
                aria-hidden="true"
              >
                account_balance
              </span>
            </div>
            <span className="font-display font-bold text-foreground">
              CapitalInvest
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="p-2 text-foreground-secondary hover:text-foreground transition-colors relative"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-[22px]">
              notifications
            </span>
            <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
          </button>
          <div
            className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-medium text-sm"
            aria-label={`${currentUser.firstName} ${currentUser.lastName}`}
          >
            {currentUser.firstName[0]}
            {currentUser.lastName[0]}
          </div>
        </div>
      </header>

      <Sidebar
        userRole={currentUser.role}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapse={setCollapsed}
        onMobileClose={() => setMobileOpen(false)}
      />

      <main
        className={cn(
          "transition-all duration-300",
          "pt-16 lg:pt-0", // Account for mobile header
          collapsed ? "lg:ml-16" : "lg:ml-64"
        )}
      >
        {children}
      </main>
    </div>
  );
}
