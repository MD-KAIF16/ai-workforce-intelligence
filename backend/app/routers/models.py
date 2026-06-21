"""AI Models API router — model comparison and recommendations."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_model_analytics

router = APIRouter(prefix="/api", tags=["Models"])


@router.get("/models")
async def model_analytics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """AI model comparison with business impact and recommendations."""
    return await get_model_analytics(db)
