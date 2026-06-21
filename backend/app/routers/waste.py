"""Waste Detection API router."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_waste_analytics

router = APIRouter(prefix="/api", tags=["Waste"])


@router.get("/waste")
async def waste_detection(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """AI waste detection — duplicates, excessive usage, and savings opportunities."""
    return await get_waste_analytics(db)
