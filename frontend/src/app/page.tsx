"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Brain, ArrowRight, BarChart3, Users, Zap, Shield, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col font-sans selection:bg-[var(--brand-primary)] selection:text-white">
      {/* Navigation */}
      <nav className="w-full flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">AI Workforce Intelligence</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-medium hover:text-[var(--brand-primary)] transition-colors">
            Sign In
          </Link>
          <Link href="/login" className="btn-primary text-sm px-6 py-2">
            Get Demo Access
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center mt-20 mb-32 relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[var(--background)] to-[var(--background)]" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface)] border border-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-sm font-medium mb-8"
        >
          <Sparkles className="w-4 h-4" />
          <span>The New Standard in AI ROI Measurement</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl leading-tight"
        >
          Measure and Optimize Your{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-secondary)]">
            AI Workforce
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-[var(--foreground-secondary)] max-w-2xl mt-8 mb-12"
        >
          The enterprise intelligence platform that transforms raw AI usage into actionable ROI, 
          employee maturity levels, and automated waste reduction.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link href="/login" className="btn-primary text-base px-8 py-4 w-full sm:w-auto inline-flex justify-center group">
            Explore Dashboard
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="#features" className="px-8 py-4 text-base font-medium text-[var(--foreground)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] rounded-xl transition-all w-full sm:w-auto inline-flex justify-center">
            View Features
          </Link>
        </motion.div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-24 bg-[var(--surface)] border-y border-[var(--border)] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Enterprise-Grade Intelligence</h2>
            <p className="text-[var(--foreground-secondary)] max-w-2xl mx-auto">
              Everything you need to scale AI adoption securely while proving tangible business value.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: BarChart3, title: "Executive ROI Analytics", desc: "Real-time dashboard measuring cost savings, productivity gains, and platform adoption." },
              { icon: Users, title: "Employee Maturity", desc: "Automatically classify employees from Beginner to AI Champion using ML efficiency scoring." },
              { icon: Zap, title: "Waste Detection", desc: "Identify duplicate prompts, inefficient models, and wasted tokens to optimize AI spend instantly." },
              { icon: Shield, title: "Explainable ML", desc: "Predictive Business Impact scoring powered by XGBoost with transparent SHAP explanations." }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-[var(--background)] border border-[var(--border)] hover:border-[var(--brand-primary)]/50 transition-colors group"
              >
                <div className="w-12 h-12 rounded-lg bg-[var(--surface-hover)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-[var(--brand-primary)]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center border-t border-[var(--border)] mt-auto">
        <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale hover:grayscale-0 transition-all">
          <Brain className="w-6 h-6" />
          <span className="font-bold tracking-tight">AI Workforce Intelligence</span>
        </div>
        <p className="text-sm text-[var(--foreground-muted)]">
          © 2026 AI Workforce Intelligence. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
