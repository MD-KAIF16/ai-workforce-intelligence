"""Prompts API router — prompt intelligence and Hall of Fame."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import get_prompt_analytics

router = APIRouter(prefix="/api", tags=["Prompts"])


@router.get("/prompts")
async def prompt_analytics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Prompt performance analytics with Hall of Fame."""
    return await get_prompt_analytics(db)
