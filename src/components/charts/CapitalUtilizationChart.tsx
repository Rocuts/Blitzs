"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn, formatCurrency } from "@/lib/utils";

interface UtilizationDataPoint {
  quarter: string;
  utilized: number;
  planned?: number;
}

interface CapitalUtilizationChartProps {
  data: UtilizationDataPoint[];
  height?: number;
  className?: string;
}

export function CapitalUtilizationChart({
  data,
  height = 250,
  className,
}: CapitalUtilizationChartProps) {
  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value}`;
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background-secondary border border-border-light rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-foreground-secondary">
                {entry.dataKey === "utilized" ? "Utilized" : "Planned"}:
              </span>
              <span className="font-medium text-foreground">
                {formatCurrency(entry.value)}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="quarter"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickFormatter={formatYAxis}
          />
          <Tooltip content={<CustomTooltip />} />
          <defs>
            <linearGradient id="colorUtilized" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#135bec" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#135bec" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="utilized"
            stroke="#135bec"
            strokeWidth={2}
            fill="url(#colorUtilized)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
