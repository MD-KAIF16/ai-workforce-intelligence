"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Clock,
  Users,
  Zap,
  AlertTriangle,
  BarChart3,
  Target,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import AnimatedCounter from "@/components/charts/animated-counter";
import TrendChart from "@/components/charts/trend-chart";
import HBarChart from "@/components/charts/bar-chart";
import DonutChart from "@/components/charts/donut-chart";
import { formatCurrency, getMaturityLabel, getMaturityBadgeClass } from "@/lib/utils";
import type { DashboardData } from "@/types";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        
        const res = await fetch("http://127.0.0.1:8000/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDashData(data);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchDashboard();
  }, [session]);

  if (loading || !dashData) {
    return (
      <div className="space-y-6">
        <div>
          <div className="skeleton h-8 w-64 mb-2" />
          <div className="skeleton h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="skeleton h-80" />
          <div className="skeleton h-80" />
        </div>
      </div>
    );
  }

  const { kpis, department_rankings, utilization_trends, top_employees, maturity_distribution, cost_trends, adoption_trends } = dashData;

  const kpiCards = [
    {
      label: "Total AI Spend",
      value: kpis.total_ai_spend,
      prefix: "$",
      icon: DollarSign,
      trend: "+12.5%",
      trendUp: true,
      color: "#6366f1",
    },
    {
      label: "AI ROI",
      value: kpis.ai_roi,
      suffix: "%",
      icon: TrendingUp,
      trend: "+8.3%",
      trendUp: true,
      color: "#10b981",
    },
    {
      label: "Hours Saved",
      value: kpis.hours_saved,
      icon: Clock,
      trend: "+15.2%",
      trendUp: true,
      color: "#8b5cf6",
    },
    {
      label: "Adoption Rate",
      value: kpis.adoption_rate,
      suffix: "%",
      icon: Users,
      trend: "+5.7%",
      trendUp: true,
      color: "#3b82f6",
    },
    {
      label: "Productivity Gain",
      value: kpis.productivity_gain,
      suffix: "%",
      icon: Zap,
      trend: "+6.1%",
      trendUp: true,
      color: "#f59e0b",
    },
    {
      label: "Cost Savings Potential",
      value: kpis.cost_reduction_potential,
      prefix: "$",
      icon: AlertTriangle,
      trend: "Actionable",
      trendUp: false,
      color: "#ef4444",
    },
    {
      label: "Avg Efficiency",
      value: kpis.avg_efficiency_score,
      suffix: "/100",
      icon: Target,
      trend: "+3.2%",
      trendUp: true,
      color: "#ec4899",
    },
    {
      label: "Total AI Sessions",
      value: kpis.total_sessions,
      icon: BarChart3,
      trend: "+22%",
      trendUp: true,
      color: "#14b8a6",
    },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Header */}
      <motion.div variants={item} className="page-header">
        <h1 className="page-title">Executive Dashboard</h1>
        <p className="page-subtitle">
          Real-time AI workforce analytics • Business outcomes & ROI insights
        </p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              variants={item}
              className="stat-card"
              id={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="stat-card-label">{kpi.label}</span>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${kpi.color}15` }}
                >
                  <Icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
              </div>
              <div className="stat-card-value">
                <AnimatedCounter
                  value={kpi.value}
                  prefix={kpi.prefix}
                  suffix={kpi.suffix}
                  decimals={kpi.suffix === "%" || kpi.suffix === "/100" ? 1 : 0}
                />
              </div>
              <div className="flex items-center gap-1 mt-2">
                {kpi.trendUp ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--success)]" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-[var(--warning)]" />
                )}
                <span className={`text-xs font-medium ${kpi.trendUp ? "text-[var(--success)]" : "text-[var(--warning)]"}`}>
                  {kpi.trend}
                </span>
                <span className="text-xs text-[var(--foreground-muted)]">vs last month</span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Charts Row 1: Trends */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          data={utilization_trends}
          title="AI Utilization Trends"
          subtitle="Daily session count across all teams"
          color="#6366f1"
          gradientId="utilGrad"
        />
        <TrendChart
          data={cost_trends}
          title="Cost Trends"
          subtitle="Daily AI spending ($)"
          color="#10b981"
          gradientId="costGrad"
        />
      </motion.div>

      {/* Charts Row 2: Rankings & Maturity */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <HBarChart
            data={department_rankings.map((d) => ({
              name: d.department_name,
              value: d.efficiency_score,
              roi: d.ai_roi,
            }))}
            title="Department Rankings"
            subtitle="AI efficiency score by team"
            nameKey="name"
            height={320}
          />
        </div>
        <DonutChart
          data={maturity_distribution.map((m) => ({
            name: getMaturityLabel(m.level),
            value: m.count,
          }))}
          title="AI Maturity Distribution"
          centerLabel="Employees"
          centerValue={kpis.total_employees.toString()}
        />
      </motion.div>

      {/* Adoption Trends */}
      <motion.div variants={item}>
        <TrendChart
          data={adoption_trends}
          title="AI Adoption Growth"
          subtitle="Daily unique active AI users"
          color="#8b5cf6"
          gradientId="adoptGrad"
        />
      </motion.div>

      {/* Top Employees by Maturity */}
      <motion.div variants={item} className="chart-container">
        <h3 className="chart-title flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--brand-primary)]" />
          AI Maturity Leaders
        </h3>
        <p className="chart-subtitle">Employees demonstrating highest AI maturity and business impact</p>
        <div className="overflow-x-auto">
          <table className="data-table mt-4">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Maturity Level</th>
                <th>Efficiency</th>
                <th>Business Impact</th>
                <th>Time Saved</th>
              </tr>
            </thead>
            <tbody>
              {top_employees.map((emp, i) => (
                <tr key={emp.id}>
                  <td className="!text-[var(--foreground)] font-medium">{emp.name}</td>
                  <td>{emp.department}</td>
                  <td>
                    <span className={getMaturityBadgeClass(emp.maturity_level)}>
                      {getMaturityLabel(emp.maturity_level)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-sm" style={{ color: emp.efficiency_score >= 70 ? "var(--success)" : "var(--warning)" }}>
                      {emp.efficiency_score.toFixed(1)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-sm text-[var(--brand-accent)]">
                      {emp.business_impact.toFixed(1)}
                    </span>
                  </td>
                  <td className="font-mono text-sm">{(emp.time_saved / 60).toFixed(0)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
