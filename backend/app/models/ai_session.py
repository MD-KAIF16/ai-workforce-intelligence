"""AI Session model — the core analytics record."""

import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Integer, Numeric, Boolean, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class AISession(Base):
    __tablename__ = "ai_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id: Mapped[str] = mapped_column(String(36), ForeignKey("employees.id"), nullable=False, index=True)
    department_id: Mapped[str] = mapped_column(String(36), ForeignKey("departments.id"), nullable=False, index=True)
    
    # AI Model used
    ai_model: Mapped[str] = mapped_column(String(50), nullable=False, index=True)  # gpt-4, claude-3, gemini, deepseek, copilot
    
    # Prompt details
    prompt_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    prompt_category: Mapped[str] = mapped_column(String(50), nullable=False, default="general")  # code, writing, analysis, design, research, general
    prompt_length: Mapped[int] = mapped_column(Integer, default=0)
    
    # Usage metrics
    tokens_used: Mapped[int] = mapped_column(Integer, nullable=False)
    cost: Mapped[float] = mapped_column(Numeric(10, 6), nullable=False)
    time_saved_min: Mapped[float] = mapped_column(Numeric(8, 2), default=0)
    session_duration_min: Mapped[float] = mapped_column(Numeric(8, 2), default=0)
    
    # Quality metrics
    output_quality: Mapped[float] = mapped_column(Numeric(3, 2), default=0)  # 0.00 - 1.00
    reuse_rate: Mapped[float] = mapped_column(Numeric(3, 2), default=0)
    user_satisfaction: Mapped[float] = mapped_column(Numeric(3, 2), default=0)
    
    # Waste detection flags
    is_duplicate: Mapped[bool] = mapped_column(Boolean, default=False)
    is_waste: Mapped[bool] = mapped_column(Boolean, default=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    employee = relationship("Employee", back_populates="sessions")
    department = relationship("Department", back_populates="sessions")
