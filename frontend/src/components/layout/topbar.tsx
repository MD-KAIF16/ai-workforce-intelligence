"use client";

import { signOut } from "next-auth/react";
import { Menu, Bell, Search, LogOut, User } from "lucide-react";

interface TopbarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
  onMobileMenuToggle?: () => void;
}

export default function Topbar({ user, onMobileMenuToggle }: TopbarProps) {
  return (
    <header className="h-14 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl sticky top-0 z-20 flex items-center justify-between px-4 md:px-6">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--surface)] text-[var(--foreground-secondary)] transition-colors"
          id="mobile-menu-toggle"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-1.5 w-64 lg:w-80">
          <Search className="w-4 h-4 text-[var(--foreground-muted)]" />
          <input
            type="text"
            placeholder="Search employees, teams, insights..."
            className="bg-transparent text-sm outline-none text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] w-full"
            id="topbar-search"
          />
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-[var(--foreground-muted)] bg-[var(--background)] border border-[var(--border)] rounded">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button
          className="relative flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--surface)] text-[var(--foreground-secondary)] transition-colors"
          id="notifications-btn"
        >
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--brand-primary)]" />
        </button>

        {/* User menu */}
        <div className="flex items-center gap-3 pl-2 ml-1 border-l border-[var(--border)]">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-[var(--foreground)]">{user?.name || "User"}</p>
            <p className="text-[11px] text-[var(--foreground-muted)] capitalize">{user?.role || "admin"}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[var(--surface)] text-[var(--foreground-muted)] hover:text-[var(--danger)] transition-colors"
            title="Sign out"
            id="sign-out-btn"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
