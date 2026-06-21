"""Pydantic schemas for dashboard API responses."""

from pydantic import BaseModel


class KPIMetrics(BaseModel):
    total_ai_spend: float
    ai_roi: float  # percentage
    hours_saved: float
    adoption_rate: float  # percentage
    productivity_gain: float  # percentage
    cost_reduction_potential: float
    total_sessions: int
    total_employees: int
    avg_efficiency_score: float
    avg_satisfaction: float


class DepartmentRanking(BaseModel):
    department_name: str
    ai_adoption: float
    ai_roi: float
    productivity: float
    cost: float
    efficiency_score: float
    maturity_level: str
    employee_count: int


class TrendDataPoint(BaseModel):
    date: str
    value: float
    label: str | None = None


class TopEmployee(BaseModel):
    id: str
    name: str
    department: str
    efficiency_score: float
    maturity_level: str
    time_saved: float
    business_impact: float


class MaturityDistribution(BaseModel):
    level: str
    count: int
    percentage: float


class DashboardResponse(BaseModel):
    kpis: KPIMetrics
    department_rankings: list[DepartmentRanking]
    utilization_trends: list[TrendDataPoint]
    top_employees: list[TopEmployee]
    maturity_distribution: list[MaturityDistribution]
    cost_trends: list[TrendDataPoint]
    adoption_trends: list[TrendDataPoint]
