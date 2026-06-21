"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  LayoutDashboard,
  Users,
  Building2,
  MessageSquareText,
  Cpu,
  AlertTriangle,
  TrendingUp,
  FileText,
  Settings,
  ChevronLeft,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Employee Intelligence", href: "/employees", icon: Users },
  { label: "Team Intelligence", href: "/teams", icon: Building2 },
  { label: "Prompt Intelligence", href: "/prompts", icon: MessageSquareText },
  { label: "AI Model Intelligence", href: "/models", icon: Cpu },
  { label: "Waste Detection", href: "/waste", icon: AlertTriangle },
  { label: "AI Adoption", href: "/adoption", icon: TrendingUp },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`sidebar ${mobileOpen ? "open" : ""} ${collapsed ? "!w-[72px]" : ""}`}
      >
        {/* Logo section */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--border)]">
          <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] flex items-center justify-center flex-shrink-0 shadow-lg">
              <Brain className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="overflow-hidden"
              >
                <h1 className="text-sm font-bold tracking-tight whitespace-nowrap">AI Workforce</h1>
                <p className="text-[10px] text-[var(--foreground-muted)] font-medium tracking-wider uppercase">Intelligence</p>
              </motion.div>
            )}
          </Link>
          
          {/* Desktop collapse toggle */}
          <button
            onClick={onToggle}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-md hover:bg-[var(--surface)] text-[var(--foreground-muted)] hover:text-[var(--foreground-tertiary)] transition-colors"
            id="sidebar-toggle"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
          
          {/* Mobile close */}
          <button
            onClick={onMobileClose}
            className="md:hidden flex items-center justify-center w-7 h-7 rounded-md hover:bg-[var(--surface)] text-[var(--foreground-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${active ? "active" : ""}`}
                onClick={onMobileClose}
                id={`nav-${item.href.replace("/", "") || "dashboard"}`}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? "text-[var(--brand-primary)]" : ""}`} />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        {!collapsed && (
          <div className="px-4 py-4 border-t border-[var(--border)]">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-[var(--surface)]">
              <div className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--foreground-secondary)] truncate">System Healthy</p>
                <p className="text-[10px] text-[var(--foreground-muted)]">100K+ records indexed</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
