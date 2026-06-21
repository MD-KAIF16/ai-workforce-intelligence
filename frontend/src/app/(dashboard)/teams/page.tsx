"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Building2 } from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import HBarChart from "@/components/charts/bar-chart";
import { formatCurrency, getMaturityLabel, getMaturityBadgeClass } from "@/lib/utils";
import type { DepartmentAnalytics } from "@/types";

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899"];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function TeamsPage() {
  const { data: session } = useSession();
  const [departments, setDepartments] = useState<DepartmentAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        const res = await fetch("http://127.0.0.1:8000/api/departments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDepartments(data.departments);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchDepartments();
  }, [session]);

  // Radar chart data
  const radarData = departments.length > 0
    ? ["Efficiency", "Productivity", "Satisfaction", "Adoption", "Quality"].map((metric) => {
        const row: Record<string, unknown> = { metric };
        departments.forEach((d) => {
          const values: Record<string, number> = {
            Efficiency: d.avg_efficiency,
            Productivity: d.avg_productivity,
            Satisfaction: d.avg_satisfaction,
            Adoption: d.ai_adoption_rate,
            Quality: d.prompt_quality,
          };
          row[d.name] = values[metric] || 0;
        });
        return row;
      })
    : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64 mb-2" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-96" />
          <div className="skeleton h-96" />
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <Building2 className="w-7 h-7 text-[var(--brand-primary)]" />
          Team Intelligence
        </h1>
        <p className="page-subtitle">Cross-department AI performance comparison and maturity analysis</p>
      </motion.div>

      {/* Department Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {departments.map((dept, i) => (
          <div key={dept.id} className="stat-card" style={{ borderTopColor: COLORS[i % COLORS.length] }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-sm font-semibold text-[var(--foreground)]">{dept.name}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">ROI</span>
                <span className="font-mono text-[var(--success)]">{dept.ai_roi.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Efficiency</span>
                <span className="font-mono">{dept.avg_efficiency.toFixed(0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Spend</span>
                <span className="font-mono">{formatCurrency(dept.total_cost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Maturity</span>
                <span className={getMaturityBadgeClass(dept.maturity_level)}>{getMaturityLabel(dept.maturity_level)}</span>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Radar & Bar */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="chart-title">Multi-Dimension Comparison</h3>
          <p className="chart-subtitle">Team performance across 5 key AI metrics</p>
          <ResponsiveContainer width="100%" height={380}>
            <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fill: "#71717a", fontSize: 10 }} />
              {departments.map((dept, i) => (
                <Radar
                  key={dept.name}
                  name={dept.name}
                  dataKey={dept.name}
                  stroke={COLORS[i % COLORS.length]}
                  fill={COLORS[i % COLORS.length]}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              ))}
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "#a1a1aa" }}
              />
              <Tooltip
                contentStyle={{
                  background: "#1c1c22",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "10px",
                  color: "#fafafa",
                  fontSize: "13px",
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <HBarChart
          data={departments.map((d) => ({
            name: d.name,
            value: d.ai_roi,
          }))}
          title="AI ROI by Department"
          subtitle="Return on AI investment (%)"
          height={380}
        />
      </motion.div>

      {/* Detailed Table */}
      <motion.div variants={item} className="chart-container overflow-x-auto">
        <h3 className="chart-title">Department Leaderboard</h3>
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Department</th>
              <th>Employees</th>
              <th>Sessions</th>
              <th>AI ROI</th>
              <th>Efficiency</th>
              <th>Productivity</th>
              <th>Satisfaction</th>
              <th>Adoption</th>
              <th>Top Model</th>
              <th>Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept.id}>
                <td className="!text-[var(--foreground)] font-medium">{dept.name}</td>
                <td className="font-mono">{dept.employee_count}</td>
                <td className="font-mono">{dept.total_sessions.toLocaleString()}</td>
                <td className="font-mono text-[var(--success)]">{dept.ai_roi.toFixed(0)}%</td>
                <td className="font-mono">{dept.avg_efficiency.toFixed(0)}</td>
                <td className="font-mono">{dept.avg_productivity.toFixed(0)}</td>
                <td className="font-mono">{dept.avg_satisfaction.toFixed(0)}</td>
                <td className="font-mono">{dept.ai_adoption_rate.toFixed(0)}%</td>
                <td><span className="badge badge-info">{dept.top_model || "—"}</span></td>
                <td className="font-mono">{formatCurrency(dept.total_cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
