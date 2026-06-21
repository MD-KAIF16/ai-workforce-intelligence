"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Brain,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  Users,
  User,
  Activity,
  Target,
  DollarSign,
  CheckCircle2,
} from "lucide-react";

const DEMO_CREDENTIALS = [
  { role: "Admin", email: "admin@aiworkforce.io", password: "admin123", icon: Building2 },
  { role: "Manager", email: "manager@aiworkforce.io", password: "manager123", icon: Users },
  { role: "Employee", email: "employee@aiworkforce.io", password: "employee123", icon: User },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        console.log("==> [AUTH_DEBUG] Client signIn returned error:", result.error);
        setError("Invalid credentials. Try a demo account below.");
      } else {
        console.log("==> [AUTH_DEBUG] Client signIn success! Redirecting to /dashboard");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (e) {
      console.error("==> [AUTH_DEBUG] Client signIn exception:", e);
      setError("Connection error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (cred: (typeof DEMO_CREDENTIALS)[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError("");
  };

  return (
    <div className="flex min-h-screen bg-[var(--background)] overflow-hidden">
      {/* LEFT PANEL - Authentication Form (45% on desktop, 60% on tablet, 100% on mobile) */}
      <div className="w-full lg:w-[45%] md:w-[60%] flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 py-12 z-10 relative bg-[var(--background)] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md mx-auto"
        >
          {/* Brand Logo & Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D5DFC] to-[#8B5CF6] flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">
                  AI Workforce Intelligence
                </h1>
                <p className="text-xs text-[var(--foreground-muted)] uppercase tracking-widest mt-0.5">
                  Enterprise AI Analytics Platform
                </p>
              </div>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight mb-2 text-[var(--foreground)]">
              Welcome Back
            </h2>
            <p className="text-[var(--foreground-tertiary)] text-sm leading-relaxed">
              Sign in to access your workforce intelligence dashboard and AI analytics platform.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-[var(--foreground-secondary)] mb-1.5">
                  Email address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-muted)] group-focus-within:text-[#6D5DFC] transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl py-3 pl-11 pr-4 text-sm text-[var(--foreground)] outline-none focus:border-[#6D5DFC] focus:ring-1 focus:ring-[#6D5DFC] transition-all"
                    required
                    id="login-email"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-[var(--foreground-secondary)] mb-1.5">
                  Password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-muted)] group-focus-within:text-[#6D5DFC] transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl py-3 pl-11 pr-11 text-sm text-[var(--foreground)] outline-none focus:border-[#6D5DFC] focus:ring-1 focus:ring-[#6D5DFC] transition-all"
                    required
                    id="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Form Options */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    rememberMe
                      ? "bg-[#6D5DFC] border-[#6D5DFC]"
                      : "border-[var(--border)] group-hover:border-[#6D5DFC]"
                  }`}
                  onClick={() => setRememberMe(!rememberMe)}
                >
                  {rememberMe && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <span className="text-sm text-[var(--foreground-secondary)] select-none">
                  Remember me
                </span>
              </label>
              <a href="#" className="text-sm font-medium text-[#6D5DFC] hover:text-[#8B5CF6] transition-colors">
                Forgot password?
              </a>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-3"
              >
                <p className="text-sm text-red-500 font-medium text-center">{error}</p>
              </motion.div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              id="login-submit"
              className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-[#6D5DFC] to-[#8B5CF6] text-white py-3.5 px-4 font-semibold shadow-lg shadow-[#6D5DFC]/25 hover:shadow-[#6D5DFC]/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 w-full h-full bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Demo Login Cards */}
          <div className="mt-10">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--border)]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-[var(--background)] text-[var(--foreground-muted)] uppercase tracking-wider text-xs font-semibold">
                  Or continue with demo
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEMO_CREDENTIALS.map((cred, i) => (
                <motion.button
                  key={cred.role}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  onClick={() => fillDemo(cred)}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[#6D5DFC]/50 hover:bg-[#6D5DFC]/5 transition-all group"
                  type="button"
                >
                  <cred.icon className="w-5 h-5 text-[var(--foreground-muted)] group-hover:text-[#6D5DFC] transition-colors" />
                  <span className="text-xs font-medium text-[var(--foreground)]">{cred.role}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* RIGHT PANEL - Premium Showcase (55% on desktop, 40% on tablet, hidden on mobile) */}
      <div className="hidden md:flex flex-col md:w-[40%] lg:w-[55%] relative bg-[#0B0F19] overflow-hidden">
        {/* Animated Background Gradients & Blobs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-[#6D5DFC] opacity-20 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute bottom-[0%] -left-[10%] w-[60%] h-[60%] rounded-full bg-[#8B5CF6] opacity-20 blur-[100px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }} />
          <div className="absolute top-[40%] left-[20%] w-[40%] h-[40%] rounded-full bg-[#3B82F6] opacity-15 blur-[90px] mix-blend-screen animate-pulse" style={{ animationDuration: '12s' }} />
          
          {/* Grid Pattern overlay */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] bg-repeat" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 flex flex-col justify-center h-full px-12 lg:px-24">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-6 tracking-tight">
              Measure and Optimize <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6]">
                Your AI Workforce
              </span>
            </h2>
            <p className="text-lg text-slate-300 mb-12 max-w-xl leading-relaxed">
              Transform AI usage into measurable business impact through workforce analytics, maturity scoring, ROI tracking, and explainable machine learning.
            </p>

            {/* Floating Glassmorphic Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-16">
              {[
                { title: "Employees Analyzed", value: "433", icon: Users, color: "from-blue-500 to-cyan-500" },
                { title: "AI Sessions", value: "85,778", icon: Activity, color: "from-purple-500 to-pink-500" },
                { title: "Prediction Accuracy", value: "94%", icon: Target, color: "from-emerald-400 to-teal-500" },
                { title: "Estimated ROI", value: "$1.2M", icon: DollarSign, color: "from-amber-400 to-orange-500" }
              ].map((stat, i) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                  className="relative group p-[1px] rounded-2xl bg-gradient-to-br from-white/10 to-white/0 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-20 transition-opacity duration-500 ease-out z-0" />
                  <div className="relative z-10 bg-[#111827]/80 backdrop-blur-xl p-5 rounded-2xl h-full border border-white/5 shadow-2xl">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} p-[1px]`}>
                        <div className="w-full h-full bg-[#111827] rounded-[11px] flex items-center justify-center">
                          <stat.icon className="w-6 h-6 text-white/90" />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-400">{stat.title}</p>
                        <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Social Proof */}
            <div className="pt-8 border-t border-white/10">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">
                Trusted by Modern Enterprise Teams
              </p>
              <div className="flex flex-wrap items-center gap-8 opacity-50">
                <span className="text-lg font-bold text-white font-sans tracking-tight">Microsoft</span>
                <span className="text-lg font-bold text-white font-sans tracking-tight">Google</span>
                <span className="text-lg font-bold text-white font-sans tracking-tight">OpenAI</span>
                <span className="text-lg font-bold text-white font-sans tracking-tight">Notion</span>
                <span className="text-lg font-bold text-white font-sans tracking-tight">GitHub</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
