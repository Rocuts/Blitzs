"use client";

import { cn } from "@/lib/utils";

interface AIScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  benchmark?: number;
  className?: string;
}

export function AIScoreBadge({
  score,
  size = "md",
  showLabel = true,
  label = "AI Confidence Score",
  benchmark,
  className,
}: AIScoreBadgeProps) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return { stroke: "#10b981", bg: "bg-success/10" };
    if (s >= 60) return { stroke: "#135bec", bg: "bg-accent/10" };
    if (s >= 40) return { stroke: "#f59e0b", bg: "bg-warning/10" };
    return { stroke: "#ef4444", bg: "bg-danger/10" };
  };

  const sizes = {
    sm: { container: "w-16 h-16", strokeWidth: 3, fontSize: "text-lg", radius: 26 },
    md: { container: "w-24 h-24", strokeWidth: 4, fontSize: "text-2xl", radius: 40 },
    lg: { container: "w-32 h-32", strokeWidth: 5, fontSize: "text-3xl", radius: 54 },
  };

  const { stroke, bg } = getScoreColor(score);
  const { container, strokeWidth, fontSize, radius } = sizes[size];
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - score) / 100) * circumference;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className={cn("relative", container)}>
        <svg className="w-full h-full -rotate-90">
          {/* Background circle */}
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Score value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-display font-bold text-foreground", fontSize)}>
            {score}
          </span>
          <span className="text-xs text-foreground-muted">/100</span>
        </div>
      </div>

      {showLabel && (
        <div className="mt-3 text-center">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {benchmark !== undefined && (
            <p className={cn(
              "text-xs mt-1",
              benchmark >= 0 ? "text-success" : "text-danger"
            )}>
              {benchmark >= 0 ? "+" : ""}{benchmark.toFixed(1)}% vs Benchmark
            </p>
          )}
        </div>
      )}
    </div>
  );
}
