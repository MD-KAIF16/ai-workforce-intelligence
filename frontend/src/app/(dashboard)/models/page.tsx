"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Cpu, Award, Sparkles } from "lucide-react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { ModelAnalytics, ModelRecommendation } from "@/types";

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899"];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function ModelsPage() {
  const { data: session } = useSession();
  const [models, setModels] = useState<ModelAnalytics[]>([]);
  const [recommendation, setRecommendation] = useState<ModelRecommendation | null>(null);
  const [totalSpend, setTotalSpend] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchModels() {
      try {
        const token = (session?.user as Record<string, unknown>)?.accessToken as string;
        if (!token) return;
        const res = await fetch("http://127.0.0.1:8000/api/models", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setModels(data.models);
          setRecommendation(data.recommendation);
          setTotalSpend(data.total_spend);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchModels();
  }, [session]);

  const radarData = ["Quality", "Satisfaction", "Productivity", "Business Impact"].map((metric) => {
    const row: Record<string, unknown> = { metric };
    models.forEach((m) => {
      const values: Record<string, number> = {
        Quality: m.avg_quality,
        Satisfaction: m.avg_satisfaction,
        Productivity: Math.min(m.avg_productivity_gain * 5, 100),
        "Business Impact": m.business_impact,
      };
      row[m.model_name] = values[metric] || 0;
    });
    return row;
  });

  if (loading) {
    return <div className="space-y-6"><div className="skeleton h-8 w-64" /><div className="skeleton h-96" /></div>;
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <Cpu className="w-7 h-7 text-[var(--brand-primary)]" />
          AI Model Intelligence
        </h1>
        <p className="page-subtitle">Compare AI model performance, cost-efficiency, and business impact</p>
      </motion.div>

      {/* Recommendation Card */}
      {recommendation && (
        <motion.div variants={item} className="hall-of-fame-card relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] flex items-center justify-center flex-shrink-0">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)] mb-1">
                Best Model Recommendation
              </h3>
              <p className="text-xl font-bold gradient-text mb-1">{recommendation.recommended_model}</p>
              <p className="text-sm text-[var(--foreground-secondary)] mb-2">{recommendation.reason}</p>
              <div className="flex gap-4">
                <span className="text-xs text-[var(--success)]">
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  Potential savings: {formatCurrency(recommendation.cost_savings)}
                </span>
                <span className="text-xs text-[var(--info)]">
                  Quality: {recommendation.quality_score.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Model Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {models.map((model, i) => (
          <div key={model.model_name} className="stat-card">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-sm font-semibold">{model.model_name}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Sessions</span>
                <span className="font-mono">{model.total_sessions.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Quality</span>
                <span className="font-mono text-[var(--success)]">{model.avg_quality.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Satisfaction</span>
                <span className="font-mono">{model.avg_satisfaction.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Cost/Session</span>
                <span className="font-mono">${model.avg_cost_per_session.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--foreground-tertiary)]">Impact</span>
                <span className="font-mono text-[var(--brand-accent)]">{model.business_impact.toFixed(1)}</span>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Radar Chart */}
      <motion.div variants={item} className="chart-container">
        <h3 className="chart-title">Model Comparison Radar</h3>
        <p className="chart-subtitle">Multi-axis comparison across quality, satisfaction, productivity, and impact</p>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.06)" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
            <PolarRadiusAxis tick={{ fill: "#71717a", fontSize: 10 }} />
            {models.map((m, i) => (
              <Radar key={m.model_name} name={m.model_name} dataKey={m.model_name} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.08} strokeWidth={2} />
            ))}
            <Legend wrapperStyle={{ fontSize: "12px", color: "#a1a1aa" }} />
            <Tooltip contentStyle={{ background: "#1c1c22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", color: "#fafafa", fontSize: "13px" }} />
          </RadarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Model Table */}
      <motion.div variants={item} className="chart-container overflow-x-auto">
        <h3 className="chart-title">Detailed Model Comparison</h3>
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Model</th>
              <th>Sessions</th>
              <th>Users</th>
              <th>Quality</th>
              <th>Satisfaction</th>
              <th>Productivity</th>
              <th>Impact</th>
              <th>Total Tokens</th>
              <th>Total Cost</th>
              <th>Avg Cost</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m) => (
              <tr key={m.model_name}>
                <td className="!text-[var(--foreground)] font-medium">{m.model_name}</td>
                <td className="font-mono">{m.total_sessions.toLocaleString()}</td>
                <td className="font-mono">{m.user_count}</td>
                <td className="font-mono text-[var(--success)]">{m.avg_quality.toFixed(0)}%</td>
                <td className="font-mono">{m.avg_satisfaction.toFixed(0)}%</td>
                <td className="font-mono">{m.avg_productivity_gain.toFixed(1)}m</td>
                <td className="font-mono text-[var(--brand-accent)]">{m.business_impact.toFixed(1)}</td>
                <td className="font-mono">{m.total_tokens.toLocaleString()}</td>
                <td className="font-mono">{formatCurrency(m.total_cost)}</td>
                <td className="font-mono">${m.avg_cost_per_session.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
