"""Pydantic schemas for department (team) analytics."""

from pydantic import BaseModel


class DepartmentAnalytics(BaseModel):
    id: str
    name: str
    employee_count: int
    total_sessions: int
    total_cost: float
    total_time_saved: float
    avg_efficiency: float
    avg_productivity: float
    avg_satisfaction: float
    ai_adoption_rate: float
    ai_roi: float
    maturity_level: str
    prompt_quality: float
    top_model: str | None = None


class DepartmentComparison(BaseModel):
    departments: list[DepartmentAnalytics]
    metrics: list[str]


class DepartmentsResponse(BaseModel):
    departments: list[DepartmentAnalytics]
    total: int
