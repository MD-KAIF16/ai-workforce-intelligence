"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { AlertTriangle, DollarSign, Copy, Zap, XCircle, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Cell as PieCell } from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { WasteMetrics } from "@/types";

const COLORS = ["#ef4444", "#f59e0b", "#6366f1", "#8b5cf6"];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function WastePage() {
  const { data: session } = useSession();
  const [waste, setWaste] = useState<WasteMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWaste() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        const res = await fetch("http://127.0.0.1:8000/api/waste", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setWaste(await res.json());
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    if (session) fetchWaste();
  }, [session]);

  if (loading || !waste) {
    return <div className="space-y-6"><div className="skeleton h-8 w-64" /><div className="skeleton h-64" /></div>;
  }

  const wasteIcons = [
    { label: "Duplicate Prompts", value: waste.duplicate_prompts, icon: Copy, color: "#ef4444" },
    { label: "Excessive Tokens", value: waste.excessive_token_sessions, icon: Zap, color: "#f59e0b" },
    { label: "Low Value Sessions", value: waste.low_value_sessions, icon: XCircle, color: "#6366f1" },
    { label: "Wrong Model", value: waste.incorrect_model_selections, icon: TrendingDown, color: "#8b5cf6" },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <AlertTriangle className="w-7 h-7 text-[var(--warning)]" />
          AI Waste Detection
        </h1>
        <p className="page-subtitle">Identify inefficiencies, reduce waste, and optimize AI spending</p>
      </motion.div>

      {/* Hero Cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card !border-[var(--danger)] !border-opacity-30">
          <p className="stat-card-label">Monthly Waste Detected</p>
          <p className="stat-card-value !text-3xl text-[var(--danger)]">{formatCurrency(waste.monthly_waste)}</p>
          <p className="text-xs text-[var(--foreground-muted)] mt-2">Total inefficient AI spend this month</p>
        </div>
        <div className="stat-card !border-[var(--success)] !border-opacity-30">
          <p className="stat-card-label">Recommended Savings</p>
          <p className="stat-card-value !text-3xl text-[var(--success)]">{formatCurrency(waste.recommended_savings)}</p>
          <p className="text-xs text-[var(--foreground-muted)] mt-2">Recoverable with optimization recommendations</p>
        </div>
      </motion.div>

      {/* Waste Type Cards */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {wasteIcons.map((w) => {
          const Icon = w.icon;
          return (
            <div key={w.label} className="stat-card !p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${w.color}15` }}>
                  <Icon className="w-3.5 h-3.5" style={{ color: w.color }} />
                </div>
                <span className="text-xs text-[var(--foreground-tertiary)]">{w.label}</span>
              </div>
              <p className="text-xl font-bold font-mono">{w.value.toLocaleString()}</p>
              <p className="text-xs text-[var(--foreground-muted)]">instances detected</p>
            </div>
          );
        })}
      </motion.div>

      {/* Charts */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="chart-title">Waste by Department</h3>
          <p className="chart-subtitle">Which teams have the most room for optimization</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={waste.waste_by_department} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="department" tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} width={100} />
              <Tooltip contentStyle={{ background: "#1c1c22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", color: "#fafafa", fontSize: "13px" }} />
              <Bar dataKey="waste" radius={[0, 6, 6, 0]} barSize={22}>
                {waste.waste_by_department.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3 className="chart-title">Waste Breakdown</h3>
          <p className="chart-subtitle">Types of AI waste and their cost impact</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={waste.waste_by_type.map((w) => ({ name: w.type, value: w.amount }))} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
                {waste.waste_by_type.map((_, i) => (
                  <PieCell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#1c1c22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", color: "#fafafa", fontSize: "13px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center">
            {waste.waste_by_type.map((w, i) => (
              <div key={w.type} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-[var(--foreground-tertiary)]">{w.type}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Waste Detail Table */}
      <motion.div variants={item} className="chart-container overflow-x-auto">
        <h3 className="chart-title">Optimization Recommendations</h3>
        <table className="data-table mt-4">
          <thead>
            <tr><th>Waste Type</th><th>Instances</th><th>Estimated Cost</th><th>Action</th></tr>
          </thead>
          <tbody>
            {waste.waste_by_type.map((w) => (
              <tr key={w.type}>
                <td className="!text-[var(--foreground)] font-medium">{w.type}</td>
                <td className="font-mono">{w.count.toLocaleString()}</td>
                <td className="font-mono text-[var(--danger)]">{formatCurrency(w.amount)}</td>
                <td><span className="badge badge-warning">Review & Optimize</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
