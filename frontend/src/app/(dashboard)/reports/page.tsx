"use client";

import { motion } from "framer-motion";
import { FileText, Download, BarChart3, Users, DollarSign, TrendingUp } from "lucide-react";
import { useSession } from "next-auth/react";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const REPORT_SECTIONS = [
  { icon: DollarSign, title: "AI Spend Analysis", description: "Total investment, cost trends, and budget utilization" },
  { icon: TrendingUp, title: "ROI & Productivity", description: "Return on AI investment and productivity gains" },
  { icon: Users, title: "Team Rankings", description: "Department performance comparison and maturity levels" },
  { icon: BarChart3, title: "Risk & Opportunities", description: "Waste areas and cost optimization recommendations" },
];

export default function ReportsPage() {
  const { data: session } = useSession();

  const handleDownload = async () => {
    try {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      const res = await fetch("http://127.0.0.1:8000/api/reports/executive", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "AI_Workforce_Intelligence_Report.pdf";
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <FileText className="w-7 h-7 text-[var(--brand-primary)]" />
          Executive Reports
        </h1>
        <p className="page-subtitle">Generate comprehensive PDF reports for leadership review</p>
      </motion.div>

      {/* Report Preview */}
      <motion.div variants={item} className="glass-card p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold gradient-text">AI Workforce Intelligence Report</h2>
            <p className="text-sm text-[var(--foreground-tertiary)] mt-1">Executive Summary • Monthly Analytics • Actionable Insights</p>
          </div>
          <button onClick={handleDownload} className="btn-primary" id="download-report">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REPORT_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.title} className="flex items-start gap-3 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <div className="w-10 h-10 rounded-lg bg-[var(--brand-glow)] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-[var(--brand-primary)]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">{section.title}</h3>
                  <p className="text-xs text-[var(--foreground-tertiary)] mt-0.5">{section.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-[var(--surface)]">
          <p className="text-xs text-[var(--foreground-muted)]">
            Reports include: AI spend analysis, ROI metrics, productivity gains by department, employee maturity distribution, 
            waste detection summary, model comparison insights, adoption forecasts, and actionable recommendations.
            Generated server-side using ReportLab with embedded charts.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
