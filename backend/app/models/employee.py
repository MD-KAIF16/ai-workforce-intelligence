"""Employee analytics profile model."""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Integer, BigInteger, Numeric, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    department_id: Mapped[str] = mapped_column(String(36), ForeignKey("departments.id"), nullable=False)
    employee_name: Mapped[str] = mapped_column(String(255), nullable=False)
    
    # AI Analytics Scores
    ai_efficiency_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    productivity_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    satisfaction_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    business_impact_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    
    # AI Maturity: beginner, intermediate, advanced, power_user, ai_champion
    ai_maturity_level: Mapped[str] = mapped_column(String(20), default="beginner")
    
    # Aggregated Usage Stats
    total_sessions: Mapped[int] = mapped_column(Integer, default=0)
    total_tokens: Mapped[int] = mapped_column(BigInteger, default=0)
    total_cost: Mapped[float] = mapped_column(Numeric(12, 4), default=0)
    total_time_saved: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    total_prompts: Mapped[int] = mapped_column(Integer, default=0)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="employee")
    department = relationship("Department", back_populates="employees")
    sessions = relationship("AISession", back_populates="employee")
    predictions = relationship("Prediction", back_populates="employee")
