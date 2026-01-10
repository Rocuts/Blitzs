"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui";
import { formatDate, formatTime, truncateAddress } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  status: "VERIFIED" | "LOGGED" | "EXECUTED" | "PENDING";
  hash?: string;
}

// Alias for backward compatibility
export type TimelineItem = TimelineEntry;

interface TimelineProps {
  entries: TimelineEntry[];
  className?: string;
}

export function Timeline({ entries, className }: TimelineProps) {
  const getStatusConfig = (status: TimelineEntry["status"]) => {
    switch (status) {
      case "VERIFIED":
        return { color: "bg-success", icon: "verified", variant: "success" as const };
      case "LOGGED":
        return { color: "bg-accent", icon: "description", variant: "info" as const };
      case "EXECUTED":
        return { color: "bg-accent", icon: "check_circle", variant: "info" as const };
      case "PENDING":
        return { color: "bg-warning", icon: "pending", variant: "warning" as const };
      default:
        return { color: "bg-foreground-muted", icon: "circle", variant: "default" as const };
    }
  };

  return (
    <div className={cn("space-y-0", className)}>
      {entries.map((entry, index) => {
        const config = getStatusConfig(entry.status);
        const isLast = index === entries.length - 1;

        return (
          <div key={entry.id} className="relative flex gap-4">
            {/* Timeline line and dot */}
            <div className="flex flex-col items-center">
              <div className={cn("w-3 h-3 rounded-full", config.color)} />
              {!isLast && (
                <div className="w-0.5 flex-1 bg-border-light min-h-[60px]" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-foreground-muted">
                      {formatDate(entry.date, "long")} • {formatTime(entry.date)}
                    </span>
                  </div>
                  <h4 className="text-sm font-medium text-foreground mb-1">
                    {entry.title}
                  </h4>
                  <p className="text-sm text-foreground-secondary">
                    {entry.description}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant={config.variant} size="sm">
                    {entry.status}
                  </Badge>
                  {entry.hash && (
                    <code className="text-xs text-foreground-muted font-mono">
                      {truncateAddress(entry.hash, 6)}
                    </code>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
