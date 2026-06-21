"""Pydantic schemas for ML predictions."""

from pydantic import BaseModel


class PredictionResult(BaseModel):
    employee_id: str
    employee_name: str
    department: str
    predicted_efficiency: float
    predicted_productivity: float
    predicted_monthly_cost: float
    predicted_cost_savings: float
    predicted_productivity_gain: float
    business_impact_score: float
    recommended_model: str | None = None
    ai_maturity_level: str | None = None
    confidence: float
    shap_explanation: list[dict] | None = None  # [{feature, value, impact}]


class PredictionsResponse(BaseModel):
    predictions: list[PredictionResult]
    model_metrics: dict | None = None
    total: int
