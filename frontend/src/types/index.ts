/* ============================================================
   TypeScript type definitions for AI Workforce Intelligence
   ============================================================ */

// ---- Authentication ----
export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "employee";
  department_id?: string;
  avatar_url?: string;
}

// ---- Dashboard ----
export interface KPIMetrics {
  total_ai_spend: number;
  ai_roi: number;
  hours_saved: number;
  adoption_rate: number;
  productivity_gain: number;
  cost_reduction_potential: number;
  total_sessions: number;
  total_employees: number;
  avg_efficiency_score: number;
  avg_satisfaction: number;
}

export interface DepartmentRanking {
  department_name: string;
  ai_adoption: number;
  ai_roi: number;
  productivity: number;
  cost: number;
  efficiency_score: number;
  maturity_level: string;
  employee_count: number;
}

export interface TrendDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface TopEmployee {
  id: string;
  name: string;
  department: string;
  efficiency_score: number;
  maturity_level: string;
  time_saved: number;
  business_impact: number;
}

export interface MaturityDistribution {
  level: string;
  count: number;
  percentage: number;
}

export interface DashboardData {
  kpis: KPIMetrics;
  department_rankings: DepartmentRanking[];
  utilization_trends: TrendDataPoint[];
  top_employees: TopEmployee[];
  maturity_distribution: MaturityDistribution[];
  cost_trends: TrendDataPoint[];
  adoption_trends: TrendDataPoint[];
}

// ---- Employee ----
export interface Employee {
  id: string;
  name: string;
  department: string;
  department_id: string;
  ai_efficiency_score: number;
  productivity_score: number;
  satisfaction_score: number;
  business_impact_score: number;
  ai_maturity_level: string;
  total_sessions: number;
  total_tokens: number;
  total_cost: number;
  total_time_saved: number;
  total_prompts: number;
}

export interface EmployeeDetail extends Employee {
  cost_efficiency: number;
  prompt_efficiency: number;
  productivity_ratio: number;
  model_preference?: string;
  top_categories?: { name: string; count: number }[];
  monthly_trend?: { month: string; sessions: number; cost: number }[];
}

// ---- Department ----
export interface DepartmentAnalytics {
  id: string;
  name: string;
  employee_count: number;
  total_sessions: number;
  total_cost: number;
  total_time_saved: number;
  avg_efficiency: number;
  avg_productivity: number;
  avg_satisfaction: number;
  ai_adoption_rate: number;
  ai_roi: number;
  maturity_level: string;
  prompt_quality: number;
  top_model?: string;
}

// ---- Prompt Intelligence ----
export interface PromptAnalytics {
  category: string;
  total_prompts: number;
  avg_quality: number;
  avg_cost: number;
  reuse_rate: number;
  success_rate: number;
  avg_tokens: number;
  total_cost: number;
}

export interface PromptHallOfFame {
  highest_roi?: {
    category: string;
    roi: number;
    description: string;
  };
  most_reused?: {
    category: string;
    reuse_rate: number;
    description: string;
  };
  most_efficient?: {
    category: string;
    efficiency: number;
    description: string;
  };
  best_cost_to_value?: {
    category: string;
    ratio: number;
    description: string;
  };
}

// ---- Model Intelligence ----
export interface ModelAnalytics {
  model_name: string;
  total_sessions: number;
  total_cost: number;
  avg_cost_per_session: number;
  avg_quality: number;
  avg_satisfaction: number;
  avg_productivity_gain: number;
  business_impact: number;
  total_tokens: number;
  user_count: number;
}

export interface ModelRecommendation {
  recommended_model: string;
  reason: string;
  cost_savings: number;
  quality_score: number;
}

// ---- Waste Detection ----
export interface WasteMetrics {
  monthly_waste: number;
  recommended_savings: number;
  duplicate_prompts: number;
  excessive_token_sessions: number;
  low_value_sessions: number;
  incorrect_model_selections: number;
  waste_by_department: { department: string; waste: number }[];
  waste_by_type: { type: string; amount: number; count: number }[];
}

// ---- Adoption ----
export interface AdoptionData {
  daily_usage: TrendDataPoint[];
  weekly_usage: TrendDataPoint[];
  monthly_usage: TrendDataPoint[];
  team_growth: { department: string; data: TrendDataPoint[] }[];
  forecast: TrendDataPoint[];
  heatmap: { day: string; hour: number; value: number }[];
}

// ---- Predictions ----
export interface PredictionResult {
  employee_id: string;
  employee_name: string;
  department: string;
  predicted_efficiency: number;
  predicted_productivity: number;
  predicted_monthly_cost: number;
  predicted_cost_savings: number;
  predicted_productivity_gain: number;
  business_impact_score: number;
  recommended_model?: string;
  ai_maturity_level?: string;
  confidence: number;
  shap_explanation?: {
    feature: string;
    value: number;
    impact: string;
  }[];
}

// ---- Navigation ----
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles?: ("admin" | "manager" | "employee")[];
}
