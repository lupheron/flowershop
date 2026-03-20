"use client";

import { cn } from "@/lib/utils";

export interface BarChartItem {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartItem[];
  maxBars?: number;
  className?: string;
}

export function BarChart({ data, maxBars = 8, className }: BarChartProps) {
  const displayData = data.slice(0, maxBars);
  const maxVal = Math.max(...displayData.map((d) => d.value), 1);

  return (
    <div className={cn("space-y-2", className)}>
      {displayData.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="w-32 truncate text-sm text-zinc-400">
            {item.label}
          </span>
          <div className="flex-1">
            <div
              className="h-6 rounded bg-[#7ec87a]/30"
              style={{ width: `${(item.value / maxVal) * 100}%` }}
            />
          </div>
          <span className="w-12 text-right text-sm font-medium text-white">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
