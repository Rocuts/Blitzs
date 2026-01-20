"use client";

import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "card";
  width?: string | number;
  height?: string | number;
  lines?: number;
  shimmer?: boolean;
}

export function Skeleton({
  className,
  variant = "rectangular",
  width,
  height,
  lines = 1,
  shimmer = true,
  ...props
}: SkeletonProps) {
  // Use shimmer effect by default (2025 standard), fallback to pulse
  const animationClass = shimmer ? "skeleton-shimmer" : "animate-pulse bg-background-tertiary";

  const variantStyles = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-lg",
    card: "rounded-xl",
  };

  const style: React.CSSProperties = {
    width: width,
    height: height,
  };

  if (variant === "text" && lines > 1) {
    return (
      <div className={cn("space-y-2", className)} {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(animationClass, variantStyles.text)}
            style={{
              width: i === lines - 1 ? "75%" : "100%",
              height: height || undefined,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(animationClass, variantStyles[variant], className)}
      style={style}
      aria-hidden="true"
      {...props}
    />
  );
}

// Pre-built skeleton patterns
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-6 rounded-xl bg-background-secondary border border-border-light",
        className
      )}
    >
      <Skeleton variant="rectangular" height={20} width="60%" className="mb-4" />
      <Skeleton variant="text" lines={3} className="mb-4" />
      <div className="flex gap-2">
        <Skeleton variant="rectangular" height={32} width={80} />
        <Skeleton variant="rectangular" height={32} width={80} />
      </div>
    </div>
  );
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex gap-4 p-4 border-b border-border-light">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} variant="text" className="flex-1" height={16} />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="flex gap-4 p-4 border-b border-border-light"
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="text"
              className="flex-1"
              height={16}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonMetricCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-6 rounded-xl bg-background-secondary border border-border-light",
        className
      )}
    >
      <Skeleton variant="text" height={14} width="40%" className="mb-3" />
      <Skeleton variant="rectangular" height={32} width="60%" className="mb-2" />
      <Skeleton variant="text" height={12} width="30%" />
    </div>
  );
}

export function SkeletonChart({
  height = 280,
  className,
}: {
  height?: number;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      <Skeleton variant="rectangular" height={height} className="w-full" />
    </div>
  );
}

export function SkeletonAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: 32, md: 40, lg: 48 };
  return (
    <Skeleton variant="circular" width={sizeMap[size]} height={sizeMap[size]} />
  );
}

// New 2025 skeleton patterns
export function SkeletonList({
  items = 3,
  className,
}: {
  items?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton variant="circular" width={40} height={40} />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" height={16} width="70%" />
            <Skeleton variant="text" height={12} width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonButton({
  width = 100,
  height = 40,
}: {
  width?: number;
  height?: number;
}) {
  return <Skeleton variant="rectangular" width={width} height={height} />;
}
