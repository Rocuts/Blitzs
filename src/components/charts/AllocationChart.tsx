"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { cn, formatCurrency } from "@/lib/utils";

interface AllocationData {
  name: string;
  value: number;
  percentage: number;
  color: string;
  [key: string]: string | number;
}

interface AllocationChartProps {
  data: AllocationData[];
  totalValue?: number;
  height?: number;
  showLegend?: boolean;
  className?: string;
}

export function AllocationChart({
  data,
  totalValue,
  height = 250,
  showLegend = true,
  className,
}: AllocationChartProps) {
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: AllocationData }> }) => {
    if (active && payload && payload.length) {
      const entry = payload[0].payload;
      return (
        <div className="bg-background-secondary border border-border-light rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground mb-1">{entry.name}</p>
          <p className="text-sm text-foreground-secondary">
            {formatCurrency(entry.value)} ({entry.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = () => (
    <div className="flex flex-col gap-2 mt-4">
      {data.map((entry, index) => (
        <div key={index} className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-foreground-secondary">{entry.name}</span>
          </div>
          <span className="font-medium text-foreground">{entry.percentage}%</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Center label */}
      {totalValue && (
        <div className="relative">
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ top: `-${height / 2 + 20}px` }}>
            <p className="text-xs text-foreground-muted">Total</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(totalValue)}</p>
          </div>
        </div>
      )}

      {showLegend && renderLegend()}
    </div>
  );
}
