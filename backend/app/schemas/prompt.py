"""Pydantic schemas for prompt intelligence."""

from pydantic import BaseModel


class PromptAnalytics(BaseModel):
    category: str
    total_prompts: int
    avg_quality: float
    avg_cost: float
    reuse_rate: float
    success_rate: float
    avg_tokens: float
    total_cost: float


class PromptHallOfFame(BaseModel):
    highest_roi: dict | None = None
    most_reused: dict | None = None
    most_efficient: dict | None = None
    best_cost_to_value: dict | None = None


class PromptsResponse(BaseModel):
    categories: list[PromptAnalytics]
    hall_of_fame: PromptHallOfFame
    total_prompts: int
    avg_reuse_rate: float
    avg_success_rate: float
    prompt_performance_index: float
