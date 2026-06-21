"""Pydantic schemas for employee-related API responses."""

from pydantic import BaseModel


class EmployeeListItem(BaseModel):
    id: str
    name: str
    department: str
    department_id: str
    ai_efficiency_score: float
    productivity_score: float
    satisfaction_score: float
    business_impact_score: float
    ai_maturity_level: str
    total_sessions: int
    total_tokens: int
    total_cost: float
    total_time_saved: float
    total_prompts: int


class EmployeeDetail(EmployeeListItem):
    cost_efficiency: float
    prompt_efficiency: float
    productivity_ratio: float
    model_preference: str | None = None
    top_categories: list[dict] | None = None
    monthly_trend: list[dict] | None = None


class EmployeesResponse(BaseModel):
    employees: list[EmployeeListItem]
    total: int
    page: int
    per_page: int
    maturity_distribution: dict[str, int]
