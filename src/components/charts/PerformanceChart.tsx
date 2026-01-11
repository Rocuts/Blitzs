"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Bar,
  ComposedChart,
} from "recharts";
import { cn } from "@/lib/utils";

interface PerformanceDataPoint {
  month: string;
  value: number;
  returns?: number;
}

interface PerformanceChartProps {
  data: PerformanceDataPoint[];
  height?: number;
  mobileHeight?: number;
  showGrid?: boolean;
  showReturns?: boolean;
  className?: string;
}

// Hook to get responsive height based on screen size
function useResponsiveHeight(desktopHeight: number, mobileHeight: number): number {
  const [height, setHeight] = useState(desktopHeight);

  useEffect(() => {
    const updateHeight = () => {
      setHeight(window.innerWidth < 768 ? mobileHeight : desktopHeight);
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, [desktopHeight, mobileHeight]);

  return height;
}

export function PerformanceChart({
  data,
  height = 300,
  mobileHeight = 200,
  showGrid = true,
  showReturns = true,
  className,
}: PerformanceChartProps) {
  const responsiveHeight = useResponsiveHeight(height, mobileHeight);
  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value}`;
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background-secondary border border-border-light rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm text-foreground-secondary">
              {entry.dataKey === "value" ? "Portfolio: " : "Returns: "}
              <span className="font-medium text-foreground">
                {formatYAxis(entry.value)}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn("w-full", className)} role="img" aria-label="Portfolio performance chart">
      <ResponsiveContainer width="100%" height={responsiveHeight}>
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />
          )}
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickFormatter={formatYAxis}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} />
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#135bec" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#135bec" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke="#135bec"
            strokeWidth={2}
            fill="url(#colorValue)"
          />
          {showReturns && (
            <Bar
              dataKey="returns"
              fill="#10b981"
              fillOpacity={0.6}
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
