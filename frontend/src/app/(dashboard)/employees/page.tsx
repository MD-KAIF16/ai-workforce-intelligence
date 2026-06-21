"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Users, Search, Filter } from "lucide-react";
import { getMaturityLabel, getMaturityBadgeClass, formatCurrency } from "@/lib/utils";
import type { Employee } from "@/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

const DEPARTMENTS = ["All", "Engineering", "Marketing", "Sales", "HR", "Operations"];

export default function EmployeesPage() {
  const { data: session } = useSession();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [maturityDist, setMaturityDist] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchEmployees();
  }, [session, department, search]);

  async function fetchEmployees() {
    try {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      if (!token) return;
      const params = new URLSearchParams({ per_page: "50" });
      if (department !== "All") params.set("department", department);
      if (search) params.set("search", search);

      const res = await fetch(`http://127.0.0.1:8000/api/employees?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setEmployees(data.employees);
        setTotal(data.total);
        setMaturityDist(data.maturity_distribution);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const maturityLevels = ["beginner", "intermediate", "advanced", "power_user", "ai_champion"];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="page-header">
        <h1 className="page-title flex items-center gap-3">
          <Users className="w-7 h-7 text-[var(--brand-primary)]" />
          Employee Intelligence
        </h1>
        <p className="page-subtitle">AI maturity levels, efficiency scores, and business impact across your workforce</p>
      </motion.div>

      {/* Maturity Summary */}
      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {maturityLevels.map((level) => (
          <div key={level} className="stat-card !p-4">
            <span className={getMaturityBadgeClass(level)}>{getMaturityLabel(level)}</span>
            <p className="stat-card-value mt-2 !text-xl">{maturityDist[level] || 0}</p>
            <p className="text-xs text-[var(--foreground-muted)] mt-1">employees</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--foreground-muted)]" />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
            id="employee-search"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              onClick={() => setDepartment(d)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                department === d
                  ? "bg-[var(--brand-primary)] text-white"
                  : "bg-[var(--surface)] text-[var(--foreground-secondary)] hover:bg-[var(--surface-hover)]"
              }`}
              id={`filter-${d.toLowerCase()}`}
            >
              {d}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Employee Table */}
      <motion.div variants={item} className="chart-container overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="chart-title">Workforce Analytics</h3>
          <span className="text-sm text-[var(--foreground-tertiary)]">{total} employees</span>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Maturity</th>
                <th>Efficiency</th>
                <th>Productivity</th>
                <th>Business Impact</th>
                <th>Sessions</th>
                <th>Cost</th>
                <th>Time Saved</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="!text-[var(--foreground)] font-medium whitespace-nowrap">{emp.name}</td>
                  <td className="whitespace-nowrap">{emp.department}</td>
                  <td>
                    <span className={getMaturityBadgeClass(emp.ai_maturity_level)}>
                      {getMaturityLabel(emp.ai_maturity_level)}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[var(--surface)]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${emp.ai_efficiency_score}%`,
                            background: emp.ai_efficiency_score >= 70 ? "var(--success)" : emp.ai_efficiency_score >= 40 ? "var(--warning)" : "var(--danger)",
                          }}
                        />
                      </div>
                      <span className="font-mono text-xs">{emp.ai_efficiency_score.toFixed(0)}</span>
                    </div>
                  </td>
                  <td className="font-mono text-sm">{emp.productivity_score.toFixed(0)}</td>
                  <td>
                    <span className="font-mono text-sm text-[var(--brand-accent)]">
                      {emp.business_impact_score.toFixed(0)}
                    </span>
                  </td>
                  <td className="font-mono text-sm">{emp.total_sessions.toLocaleString()}</td>
                  <td className="font-mono text-sm">{formatCurrency(emp.total_cost)}</td>
                  <td className="font-mono text-sm">{(emp.total_time_saved / 60).toFixed(0)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </motion.div>
  );
}
