"""Prediction model — ML output with SHAP explanations."""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Numeric, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id: Mapped[str] = mapped_column(String(36), ForeignKey("employees.id"), nullable=False, index=True)
    
    # Predicted scores
    predicted_efficiency: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    predicted_productivity: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    predicted_monthly_cost: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    predicted_cost_savings: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    predicted_productivity_gain: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    business_impact_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    
    # Recommendations
    recommended_model: Mapped[str | None] = mapped_column(String(50), nullable=True)
    ai_maturity_level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    
    # Explainability
    shap_explanation: Mapped[dict | None] = mapped_column(JSON, nullable=True)  # Top SHAP features
    
    # Model metadata
    model_used: Mapped[str] = mapped_column(String(50), default="xgboost")  # which ML model made this
    confidence: Mapped[float] = mapped_column(Numeric(5, 4), default=0)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    employee = relationship("Employee", back_populates="predictions")
