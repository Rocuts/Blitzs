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

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        userRole={currentUser.role}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        collapsed={collapsed}
        onCollapse={setCollapsed}
      />
      <main
        className={cn(
          "transition-all duration-300",
          collapsed ? "ml-16" : "ml-64"
        )}
      >
        {children}
      </main>
    </div>
  );
}
