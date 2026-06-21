"use client";

import { motion } from "framer-motion";
import { Settings, Shield, Database, Bell, Palette } from "lucide-react";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function SettingsPage() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-3xl">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <Settings className="w-7 h-7 text-[var(--brand-primary)]" />
          Settings
        </h1>
        <p className="page-subtitle">Platform configuration and preferences</p>
      </motion.div>

      {/* Settings Sections */}
      {[
        { icon: Shield, title: "Security", description: "JWT authentication, role-based access control, rate limiting", items: ["JWT Token Expiry: 24 hours", "RBAC: Admin, Manager, Employee", "Rate Limit: 60 req/min", "SQL Injection: Protected via SQLAlchemy ORM"] },
        { icon: Database, title: "Database", description: "Connection and data management", items: ["Engine: SQLite (dev) / PostgreSQL (prod)", "Records: 100,000+ AI sessions", "Employees: 430+ profiles", "Departments: 5 teams"] },
        { icon: Bell, title: "Notifications", description: "Alert preferences and thresholds", items: ["Waste threshold alerts", "Adoption milestone notifications", "Weekly digest reports", "Budget overage warnings"] },
        { icon: Palette, title: "Appearance", description: "UI customization", items: ["Theme: Dark (Active)", "Glassmorphism effects: Enabled", "Animations: Enabled", "Compact mode: Disabled"] },
      ].map((section) => {
        const Icon = section.icon;
        return (
          <motion.div key={section.title} variants={item} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--brand-glow)] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[var(--brand-primary)]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">{section.title}</h3>
                <p className="text-xs text-[var(--foreground-tertiary)]">{section.description}</p>
              </div>
            </div>
            <div className="space-y-2">
              {section.items.map((i) => (
                <div key={i} className="flex items-center gap-2 py-2 px-3 rounded-md bg-[var(--surface)] text-sm text-[var(--foreground-secondary)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                  {i}
                </div>
              ))}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
