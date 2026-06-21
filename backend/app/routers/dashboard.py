"""Dashboard API router — executive-level KPIs and trends."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import (
    get_dashboard_kpis,
    get_department_rankings,
    get_utilization_trends,
    get_top_employees,
    get_maturity_distribution,
    get_cost_trends,
    get_adoption_trends,
)

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard")
async def dashboard(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Executive dashboard — aggregated KPIs and trends."""
    kpis = await get_dashboard_kpis(db)
    dept_rankings = await get_department_rankings(db)
    util_trends = await get_utilization_trends(db)
    top_emps = await get_top_employees(db)
    maturity = await get_maturity_distribution(db)
    costs = await get_cost_trends(db)
    adoption = await get_adoption_trends(db)

    return {
        "kpis": kpis,
        "department_rankings": dept_rankings,
        "utilization_trends": util_trends,
        "top_employees": top_emps,
        "maturity_distribution": maturity,
        "cost_trends": costs,
        "adoption_trends": adoption,
    }
