"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import TrendChart from "@/components/charts/trend-chart";
import type { AdoptionData } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const DEPT_COLORS: Record<string, string> = {
  Engineering: "#6366f1", Marketing: "#8b5cf6", Sales: "#10b981", HR: "#f59e0b", Operations: "#ec4899",
};

export default function AdoptionPage() {
  const { data: session } = useSession();
  const [adoption, setAdoption] = useState<AdoptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"daily" | "weekly" | "monthly">("daily");

  useEffect(() => {
    async function fetchAdoption() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        const res = await fetch("http://127.0.0.1:8000/api/adoption", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setAdoption(await res.json());
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    if (session) fetchAdoption();
  }, [session]);

  if (loading || !adoption) {
    return <div className="space-y-6"><div className="skeleton h-8 w-64" /><div className="skeleton h-80" /></div>;
  }

  const currentData = timeRange === "daily" ? adoption.daily_usage : timeRange === "weekly" ? adoption.weekly_usage : adoption.monthly_usage;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <TrendingUp className="w-7 h-7 text-[var(--brand-primary)]" />
          AI Adoption Intelligence
        </h1>
        <p className="page-subtitle">Track adoption growth, forecast future trends, and identify usage patterns</p>
      </motion.div>

      {/* Time Range Toggle */}
      <motion.div variants={item} className="flex gap-2">
        {(["daily", "weekly", "monthly"] as const).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              timeRange === range ? "bg-[var(--brand-primary)] text-white" : "bg-[var(--surface)] text-[var(--foreground-secondary)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            {range}
          </button>
        ))}
      </motion.div>

      {/* Main Usage Trend */}
      <motion.div variants={item}>
        <TrendChart
          data={currentData}
          title={`AI Usage — ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}`}
          subtitle="Total AI sessions over time"
          color="#6366f1"
          gradientId="adoptionMain"
          height={320}
        />
      </motion.div>

      {/* Team Growth */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {adoption.team_growth.map((team) => (
          <TrendChart
            key={team.department}
            data={team.data}
            title={`${team.department} Growth`}
            subtitle="Active users per month"
            color={DEPT_COLORS[team.department] || "#6366f1"}
            gradientId={`team-${team.department}`}
            height={200}
          />
        ))}
      </motion.div>

      {/* Forecast */}
      {adoption.forecast.length > 0 && (
        <motion.div variants={item}>
          <TrendChart
            data={[...adoption.monthly_usage.slice(-3), ...adoption.forecast]}
            title="Adoption Forecast"
            subtitle="Projected usage for the next 3 months based on current trends"
            color="#10b981"
            gradientId="forecastGrad"
            height={280}
          />
        </motion.div>
      )}

      {/* Heatmap */}
      <motion.div variants={item} className="chart-container">
        <h3 className="chart-title">Usage Heatmap</h3>
        <p className="chart-subtitle">Peak AI usage by day of week and hour</p>
        <div className="overflow-x-auto mt-4">
          <div className="min-w-[600px]">
            <div className="flex gap-1">
              <div className="w-12" />
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="flex-1 text-center text-[10px] text-[var(--foreground-muted)]">
                  {i + 8}:00
                </div>
              ))}
            </div>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
              const dayData = adoption.heatmap.filter((h) => h.day === day);
              const maxVal = Math.max(...adoption.heatmap.map((h) => h.value), 1);
              return (
                <div key={day} className="flex gap-1 mt-1">
                  <div className="w-12 text-xs text-[var(--foreground-tertiary)] flex items-center">{day}</div>
                  {dayData.map((cell, i) => {
                    const intensity = cell.value / maxVal;
                    return (
                      <div
                        key={i}
                        className="flex-1 h-8 rounded-sm transition-colors"
                        style={{
                          background: `rgba(99, 102, 241, ${Math.max(0.05, intensity * 0.8)})`,
                        }}
                        title={`${day} ${cell.hour}:00 — ${cell.value} sessions`}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4 justify-end">
          <span className="text-[10px] text-[var(--foreground-muted)]">Less</span>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((v) => (
            <div key={v} className="w-4 h-4 rounded-sm" style={{ background: `rgba(99, 102, 241, ${v})` }} />
          ))}
          <span className="text-[10px] text-[var(--foreground-muted)]">More</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
