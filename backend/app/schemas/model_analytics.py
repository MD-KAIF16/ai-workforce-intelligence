"""Pydantic schemas for AI model analytics."""

from pydantic import BaseModel


class ModelAnalytics(BaseModel):
    model_name: str
    total_sessions: int
    total_cost: float
    avg_cost_per_session: float
    avg_quality: float
    avg_satisfaction: float
    avg_productivity_gain: float
    business_impact: float
    total_tokens: int
    user_count: int


class ModelRecommendation(BaseModel):
    recommended_model: str
    reason: str
    cost_savings: float
    quality_score: float


class ModelsResponse(BaseModel):
    models: list[ModelAnalytics]
    recommendation: ModelRecommendation | None = None
    total_spend: float
    best_roi_model: str | None = None
