"use client";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui";
import type { AIInsight } from "@/types";

interface AIInsightSidebarProps {
  insights: AIInsight[];
  matchPercentage?: number;
  className?: string;
}

export function AIInsightSidebar({
  insights,
  matchPercentage,
  className,
}: AIInsightSidebarProps) {
  const getInsightConfig = (type: AIInsight["type"]) => {
    switch (type) {
      case "success":
        return { icon: "check_circle", color: "text-success", bg: "bg-success/10" };
      case "warning":
        return { icon: "warning", color: "text-warning", bg: "bg-warning/10" };
      case "info":
        return { icon: "info", color: "text-accent", bg: "bg-accent/10" };
      case "suggestion":
        return { icon: "lightbulb", color: "text-purple-400", bg: "bg-purple-400/10" };
      default:
        return { icon: "info", color: "text-foreground-muted", bg: "bg-background-tertiary" };
    }
  };

  return (
    <aside
      className={cn("space-y-4", className)}
      aria-label="AI Insights"
      aria-live="polite"
      aria-atomic="false"
    >
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-accent icon-md" aria-hidden="true">
          auto_awesome
        </span>
        <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
      </div>

      {matchPercentage !== undefined && (
        <Card className="bg-accent/5 border-accent/20">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-accent icon-sm" aria-hidden="true">
                analytics
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-foreground">
                Based on initial inputs, this asset matches{" "}
                <span className="font-bold text-accent">{matchPercentage}%</span>{" "}
                of your portfolio strategy.
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3" role="log" aria-label="AI analysis updates">
        {insights.map((insight) => {
          const { icon, color, bg } = getInsightConfig(insight.type);

          return (
            <div
              key={insight.id}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg",
                bg
              )}
              role="article"
              aria-label={`${insight.type} insight`}
            >
              <span className={cn("material-symbols-outlined icon-sm mt-0.5", color)} aria-hidden="true">
                {icon}
              </span>
              <div className="flex-1">
                <p className="text-sm text-foreground">{insight.message}</p>
                {insight.action && (
                  <button className="text-xs font-medium text-accent hover:underline mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
                    {insight.action}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border-light">
        <p className="text-xs text-foreground-muted text-center">
          Powered by BLITZS AI
        </p>
      </div>
    </aside>
  );
}
