import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toFixed(2)}`;
}

export function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatHours(minutes: number): string {
  const hours = minutes / 60;
  if (hours >= 1000) {
    return `${(hours / 1000).toFixed(1)}K hrs`;
  }
  return `${hours.toFixed(0)} hrs`;
}

export function getMaturityColor(level: string): string {
  const colors: Record<string, string> = {
    beginner: "#a1a1aa",
    intermediate: "#60a5fa",
    advanced: "#34d399",
    power_user: "#a78bfa",
    ai_champion: "#f0abfc",
  };
  return colors[level] || "#a1a1aa";
}

export function getMaturityLabel(level: string): string {
  const labels: Record<string, string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    power_user: "Power User",
    ai_champion: "AI Champion",
  };
  return labels[level] || level;
}

export function getMaturityBadgeClass(level: string): string {
  const classes: Record<string, string> = {
    beginner: "maturity-beginner",
    intermediate: "maturity-intermediate",
    advanced: "maturity-advanced",
    power_user: "maturity-power-user",
    ai_champion: "maturity-ai-champion",
  };
  return `badge ${classes[level] || "maturity-beginner"}`;
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "var(--success)";
  if (score >= 60) return "var(--info)";
  if (score >= 40) return "var(--warning)";
  return "var(--danger)";
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
