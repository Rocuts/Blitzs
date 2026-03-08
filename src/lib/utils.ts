import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Tailwind class merging utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Currency formatting
export function formatCurrency(
  amount: number,
  currency: string = "USD",
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    ...options,
  }).format(amount);
}

// Percentage formatting
export function formatPercentage(value: number, decimals: number = 1): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

// Number abbreviation (1K, 1M, 1B, etc.)
export function abbreviateNumber(value: number): string {
  const suffixes = ["", "K", "M", "B", "T"];
  const tier = Math.floor(Math.log10(Math.abs(value)) / 3);
  if (tier === 0) return value.toString();
  const suffix = suffixes[tier];
  const scale = Math.pow(10, tier * 3);
  const scaled = value / scale;
  return scaled.toFixed(1).replace(/\.0$/, "") + suffix;
}

// Date formatting
export function formatDate(
  date: string | Date,
  format: "short" | "long" | "relative" = "short"
): string {
  const d = new Date(date);

  if (format === "relative") {
    return formatRelativeTime(d);
  }

  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: format === "long" ? "long" : "short",
    day: "numeric",
  });
}

// Relative time (e.g., "2 hours ago")
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) return formatDate(date, "short");
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "Just now";
}

// Format time with hours and minutes
export function formatTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Risk level type
export type RiskLevel = "low" | "moderate" | "high";

// Risk level to color mapping
export function getRiskColor(risk: RiskLevel): string {
  const colors = {
    low: "#10b981",
    moderate: "#f59e0b",
    high: "#ef4444",
  };
  return colors[risk];
}

// Risk level to background color
export function getRiskBgColor(risk: RiskLevel): string {
  const colors = {
    low: "rgba(16, 185, 129, 0.1)",
    moderate: "rgba(245, 158, 11, 0.1)",
    high: "rgba(239, 68, 68, 0.1)",
  };
  return colors[risk];
}

// Status to badge variant mapping
export function getStatusVariant(
  status: string
): "default" | "success" | "warning" | "danger" {
  const map: Record<string, "default" | "success" | "warning" | "danger"> = {
    active: "success",
    completed: "success",
    approved: "success",
    verified: "success",
    pending: "default",
    pending_review: "default",
    under_review: "warning",
    revision_requested: "warning",
    in_progress: "warning",
    cancelled: "danger",
    rejected: "danger",
    failed: "danger",
  };
  return map[status] || "default";
}

// Truncate blockchain address
export function truncateAddress(address: string, chars: number = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// File size formatting
export function formatFileSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let unitIndex = 0;
  let size = bytes;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

// Generate unique ID
export function generateId(prefix: string = "id"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Delay utility for simulating async operations
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Capitalize first letter
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Format asset class to display string
export function formatAssetClass(assetClass: string): string {
  const map: Record<string, string> = {
    real_estate: "Real Estate",
    private_equity: "Private Equity",
    infrastructure: "Infrastructure",
    venture_capital: "Venture Capital",
    debt: "Debt/Fixed Income",
    renewables: "Renewables",
    tech: "Technology",
  };
  return map[assetClass] || capitalize(assetClass.replace(/_/g, " "));
}

// Calculate percentage change
export function calculateChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

// Clamp a number between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Safely parse a string to number, returning default on failure
export function safeParseNumber(value: string, defaultValue: number = 0): number {
  if (value === "" || value === null || value === undefined) {
    return defaultValue;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Get the site URL for auth redirects.
 * Priority: NEXT_PUBLIC_SITE_URL > Vercel auto-detected URL > window.location.origin > localhost
 */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  if (process.env.NEXT_PUBLIC_VERCEL_URL) {
    return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`;
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://localhost:3000";
}
