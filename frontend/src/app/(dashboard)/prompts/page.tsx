"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { MessageSquareText, Trophy, Star, Zap, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { PromptAnalytics, PromptHallOfFame } from "@/types";

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#3b82f6"];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const HALL_OF_FAME_ICONS = [
  { key: "highest_roi", label: "Highest ROI", icon: TrophyIcon, color: "#f59e0b" },
  { key: "most_reused", label: "Most Reused", icon: Star, color: "#8b5cf6" },
  { key: "most_efficient", label: "Most Efficient", icon: Zap, color: "#10b981" },
  { key: "best_cost_to_value", label: "Best Value", icon: DollarSign, color: "#3b82f6" },
];

function TrophyIcon(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return <Trophy {...(props as unknown as React.ComponentProps<typeof Trophy>)} />;
}

export default function PromptsPage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<PromptAnalytics[]>([]);
  const [hallOfFame, setHallOfFame] = useState<PromptHallOfFame>({});
  const [stats, setStats] = useState({ total: 0, avgReuse: 0, avgSuccess: 0, ppi: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPrompts() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        const res = await fetch("http://127.0.0.1:8000/api/prompts", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories);
          setHallOfFame(data.hall_of_fame);
          setStats({
            total: data.total_prompts,
            avgReuse: data.avg_reuse_rate,
            avgSuccess: data.avg_success_rate,
            ppi: data.prompt_performance_index,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchPrompts();
  }, [session]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-40" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <MessageSquareText className="w-7 h-7 text-[var(--brand-primary)]" />
          Prompt Intelligence
        </h1>
        <p className="page-subtitle">Prompt performance analytics, reuse patterns, and the Prompt Hall of Fame</p>
      </motion.div>

      {/* Summary KPIs */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="stat-card-label">Total Prompts</p>
          <p className="stat-card-value !text-xl">{stats.total.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="stat-card-label">Avg Reuse Rate</p>
          <p className="stat-card-value !text-xl">{stats.avgReuse.toFixed(1)}%</p>
        </div>
        <div className="stat-card">
          <p className="stat-card-label">Avg Success Rate</p>
          <p className="stat-card-value !text-xl">{stats.avgSuccess.toFixed(1)}%</p>
        </div>
        <div className="stat-card">
          <p className="stat-card-label">Performance Index</p>
          <p className="stat-card-value !text-xl gradient-text">{stats.ppi.toFixed(1)}</p>
        </div>
      </motion.div>

      {/* Prompt Hall of Fame */}
      <motion.div variants={item}>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#f59e0b]" />
          Prompt Hall of Fame
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HALL_OF_FAME_ICONS.map((fame) => {
            const data = hallOfFame[fame.key as keyof PromptHallOfFame] as Record<string, unknown> | undefined;
            if (!data) return null;
            return (
              <div key={fame.key} className="hall-of-fame-card relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${fame.color}20` }}>
                    <fame.icon className="w-4 h-4" style={{ color: fame.color }} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)]">{fame.label}</span>
                </div>
                <p className="text-lg font-bold text-[var(--foreground)] capitalize mb-1">
                  {String(data.category || "")}
                </p>
                <p className="text-xs text-[var(--foreground-tertiary)] leading-relaxed">
                  {String(data.description || "")}
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Category Performance Chart */}
      <motion.div variants={item} className="chart-container">
        <h3 className="chart-title">Prompt Category Performance</h3>
        <p className="chart-subtitle">Success rate by prompt category</p>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={categories} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="category" tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#1c1c22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", color: "#fafafa", fontSize: "13px" }} />
            <Bar dataKey="success_rate" radius={[6, 6, 0, 0]} barSize={40}>
              {categories.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Category Table */}
      <motion.div variants={item} className="chart-container overflow-x-auto">
        <h3 className="chart-title">Prompt Performance Index</h3>
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Category</th>
              <th>Total Prompts</th>
              <th>Avg Quality</th>
              <th>Reuse Rate</th>
              <th>Success Rate</th>
              <th>Avg Tokens</th>
              <th>Avg Cost</th>
              <th>Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.category}>
                <td className="!text-[var(--foreground)] font-medium capitalize">{cat.category}</td>
                <td className="font-mono">{cat.total_prompts.toLocaleString()}</td>
                <td className="font-mono">{cat.avg_quality.toFixed(0)}%</td>
                <td className="font-mono">{cat.reuse_rate.toFixed(1)}%</td>
                <td className="font-mono text-[var(--success)]">{cat.success_rate.toFixed(1)}%</td>
                <td className="font-mono">{cat.avg_tokens.toLocaleString()}</td>
                <td className="font-mono">${cat.avg_cost.toFixed(4)}</td>
                <td className="font-mono">${cat.total_cost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
