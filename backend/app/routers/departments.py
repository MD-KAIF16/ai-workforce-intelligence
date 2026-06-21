"""Departments API router."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_department_analytics

router = APIRouter(prefix="/api", tags=["Departments"])


@router.get("/departments")
async def list_departments(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Department analytics with ROI and maturity levels."""
    departments = await get_department_analytics(db)
    return {"departments": departments, "total": len(departments)}
