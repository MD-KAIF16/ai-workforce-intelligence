"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#3b82f6"];

interface HBarChartProps {
  data: { name: string; value: number; [key: string]: unknown }[];
  height?: number;
  title?: string;
  subtitle?: string;
  valueKey?: string;
  nameKey?: string;
  color?: string;
  showColors?: boolean;
}

export default function HBarChart({
  data,
  height = 280,
  title,
  subtitle,
  valueKey = "value",
  nameKey = "name",
  showColors = true,
}: HBarChartProps) {
  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      {subtitle && <p className="chart-subtitle">{subtitle}</p>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.04)"
            horizontal={false}
          />
          <XAxis
            type="number"
            tick={{ fill: "#71717a", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey={nameKey}
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={100}
          />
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
          <Bar
            dataKey={valueKey}
            radius={[0, 6, 6, 0]}
            barSize={24}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={showColors ? COLORS[index % COLORS.length] : COLORS[0]}
                opacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
