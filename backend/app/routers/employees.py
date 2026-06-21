"""Employees API router."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_employee_analytics

router = APIRouter(prefix="/api", tags=["Employees"])


@router.get("/employees")
async def list_employees(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    department: str | None = None,
    search: str | None = None,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """List employees with analytics, filterable and paginated."""
    return await get_employee_analytics(db, page, per_page, department, search)
