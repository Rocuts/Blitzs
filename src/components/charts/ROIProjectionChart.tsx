"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";

interface ROIDataPoint {
  year: string;
  traditional: number;
  projected: number;
}

interface ROIProjectionChartProps {
  data: ROIDataPoint[];
  height?: number;
  mobileHeight?: number;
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

export function ROIProjectionChart({
  data,
  height = 250,
  mobileHeight = 180,
  className,
}: ROIProjectionChartProps) {
  const responsiveHeight = useResponsiveHeight(height, mobileHeight);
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
                {entry.dataKey === "traditional" ? "Traditional ETF" : "Projected"}:
              </span>
              <span className="font-medium text-foreground">{entry.value}%</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomLegend = () => (
    <div className="flex items-center justify-center gap-6 mt-4">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-sm bg-[#64748b]" />
        <span className="text-sm text-foreground-secondary">Traditional Energy ETF</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-sm bg-[#135bec]" />
        <span className="text-sm text-foreground-secondary">Solaris Projections</span>
      </div>
    </div>
  );

  return (
    <div className={cn("w-full", className)} role="img" aria-label="ROI projection comparison chart">
      <ResponsiveContainer width="100%" height={responsiveHeight}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="year"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="traditional"
            fill="#64748b"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
          <Bar
            dataKey="projected"
            fill="#135bec"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
      <CustomLegend />
    </div>
  );
}
