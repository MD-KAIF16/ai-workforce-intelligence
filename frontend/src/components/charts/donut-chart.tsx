"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = ["#71717a", "#3b82f6", "#10b981", "#8b5cf6", "#f0abfc"];

interface DonutChartProps {
  data: { name: string; value: number }[];
  height?: number;
  title?: string;
  centerLabel?: string;
  centerValue?: string;
  colors?: string[];
}

export default function DonutChart({
  data,
  height = 240,
  title,
  centerLabel,
  centerValue,
  colors = COLORS,
}: DonutChartProps) {
  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <div className="relative">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#1c1c22",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "10px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                color: "#fafafa",
                fontSize: "13px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        {centerLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-[var(--foreground)]">{centerValue}</span>
            <span className="text-xs text-[var(--foreground-tertiary)]">{centerLabel}</span>
          </div>
        )}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 justify-center">
        {data.map((item, i) => (
          <div key={item.name} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className="text-xs text-[var(--foreground-tertiary)]">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
