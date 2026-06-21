"""Adoption Intelligence API router."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_adoption_analytics

router = APIRouter(prefix="/api", tags=["Adoption"])


@router.get("/adoption")
async def adoption_intelligence(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """AI adoption trends, forecasting, and heatmap data."""
    return await get_adoption_analytics(db)
