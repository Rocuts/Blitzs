"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, loading, user } = useAuth();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/register");
    }
  }, [loading, user, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
          <p className="text-foreground-secondary text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // If no profile yet (still loading or not authenticated), return null
  if (!profile) {
    return null;
  }

  const userName = `${profile.first_name} ${profile.last_name}`;
  const userInitials = `${profile.first_name[0] || ""}${profile.last_name[0] || ""}`;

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
            aria-label={userName}
          >
            {userInitials}
          </div>
        </div>
      </header>

      <Sidebar
        userRole={profile.role}
        userName={userName}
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
