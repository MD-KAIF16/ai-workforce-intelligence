"""Analytics service — business logic for all dashboard computations."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, case, desc, and_, extract
from datetime import datetime, timedelta
from app.models.ai_session import AISession
from app.models.employee import Employee
from app.models.department import Department


async def get_dashboard_kpis(db: AsyncSession) -> dict:
    """Compute executive KPI metrics."""
    # Total spend
    spend_result = await db.execute(select(func.sum(AISession.cost)))
    total_spend = float(spend_result.scalar() or 0)

    # Total time saved (in minutes)
    time_result = await db.execute(select(func.sum(AISession.time_saved_min)))
    total_time_min = float(time_result.scalar() or 0)
    hours_saved = total_time_min / 60

    # ROI = (value of time saved - cost) / cost × 100
    hourly_rate = 75  # Average hourly rate
    time_value = hours_saved * hourly_rate
    roi = ((time_value - total_spend) / max(total_spend, 1)) * 100

    # Total sessions & employees
    sessions_count = await db.execute(select(func.count(AISession.id)))
    total_sessions = sessions_count.scalar() or 0

    emp_count = await db.execute(select(func.count(Employee.id)))
    total_employees = emp_count.scalar() or 0

    # Adoption rate (% of employees with > 10 sessions)
    active_emp = await db.execute(
        select(func.count(Employee.id)).where(Employee.total_sessions > 10)
    )
    active_count = active_emp.scalar() or 0
    adoption_rate = (active_count / max(total_employees, 1)) * 100

    # Average efficiency & satisfaction
    avg_eff = await db.execute(select(func.avg(Employee.ai_efficiency_score)))
    avg_efficiency = float(avg_eff.scalar() or 0)

    avg_sat = await db.execute(select(func.avg(Employee.satisfaction_score)))
    avg_satisfaction = float(avg_sat.scalar() or 0)

    # Productivity gain (avg productivity score)
    avg_prod = await db.execute(select(func.avg(Employee.productivity_score)))
    productivity_gain = float(avg_prod.scalar() or 0)

    # Cost reduction potential (waste sessions cost)
    waste_result = await db.execute(
        select(func.sum(AISession.cost)).where(AISession.is_waste == True)
    )
    cost_reduction = float(waste_result.scalar() or 0)

    return {
        "total_ai_spend": round(total_spend, 2),
        "ai_roi": round(roi, 1),
        "hours_saved": round(hours_saved, 1),
        "adoption_rate": round(adoption_rate, 1),
        "productivity_gain": round(productivity_gain, 1),
        "cost_reduction_potential": round(cost_reduction, 2),
        "total_sessions": total_sessions,
        "total_employees": total_employees,
        "avg_efficiency_score": round(avg_efficiency, 1),
        "avg_satisfaction": round(avg_satisfaction, 1),
    }


async def get_department_rankings(db: AsyncSession) -> list:
    """Get department analytics ranked by efficiency."""
    result = await db.execute(
        select(
            Department.name,
            func.count(Employee.id).label("emp_count"),
            func.avg(Employee.ai_efficiency_score).label("avg_eff"),
            func.avg(Employee.productivity_score).label("avg_prod"),
            func.avg(Employee.satisfaction_score).label("avg_sat"),
            func.sum(Employee.total_cost).label("total_cost"),
            func.sum(Employee.total_time_saved).label("total_time"),
            func.sum(Employee.total_sessions).label("total_sessions"),
        )
        .join(Employee, Employee.department_id == Department.id)
        .group_by(Department.name)
        .order_by(desc("avg_eff"))
    )
    rows = result.all()

    rankings = []
    for row in rows:
        time_value = (float(row.total_time or 0) / 60) * 75
        cost = float(row.total_cost or 0)
        roi = ((time_value - cost) / max(cost, 1)) * 100

        avg_eff = float(row.avg_eff or 0)
        if avg_eff >= 70:
            maturity = "advanced"
        elif avg_eff >= 50:
            maturity = "intermediate"
        else:
            maturity = "beginner"

        active = int(row.total_sessions or 0) / max(int(row.emp_count or 1), 1)
        adoption = min(100, (active / 100) * 100)

        rankings.append({
            "department_name": row.name,
            "ai_adoption": round(adoption, 1),
            "ai_roi": round(roi, 1),
            "productivity": round(float(row.avg_prod or 0), 1),
            "cost": round(cost, 2),
            "efficiency_score": round(avg_eff, 1),
            "maturity_level": maturity,
            "employee_count": int(row.emp_count or 0),
        })

    return rankings


async def get_utilization_trends(db: AsyncSession, days: int = 30) -> list:
    """Get daily session counts for trend visualization."""
    start = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(
            func.date(AISession.created_at).label("day"),
            func.count(AISession.id).label("count"),
        )
        .where(AISession.created_at >= start)
        .group_by(func.date(AISession.created_at))
        .order_by("day")
    )
    return [{"date": str(row.day), "value": row.count} for row in result.all()]


async def get_top_employees(db: AsyncSession, limit: int = 10) -> list:
    """Get top employees by efficiency score with business impact."""
    result = await db.execute(
        select(Employee, Department.name.label("dept_name"))
        .join(Department, Employee.department_id == Department.id)
        .order_by(desc(Employee.ai_efficiency_score))
        .limit(limit)
    )
    rows = result.all()

    return [
        {
            "id": emp.id,
            "name": emp.employee_name,
            "department": dept_name,
            "efficiency_score": float(emp.ai_efficiency_score),
            "maturity_level": emp.ai_maturity_level,
            "time_saved": float(emp.total_time_saved),
            "business_impact": float(emp.business_impact_score),
        }
        for emp, dept_name in rows
    ]


async def get_maturity_distribution(db: AsyncSession) -> list:
    """Get count of employees at each AI maturity level."""
    result = await db.execute(
        select(
            Employee.ai_maturity_level,
            func.count(Employee.id).label("count"),
        )
        .group_by(Employee.ai_maturity_level)
    )
    rows = result.all()
    total = sum(r.count for r in rows)

    levels = ["beginner", "intermediate", "advanced", "power_user", "ai_champion"]
    distribution = []
    for level in levels:
        count = next((r.count for r in rows if r.ai_maturity_level == level), 0)
        distribution.append({
            "level": level,
            "count": count,
            "percentage": round((count / max(total, 1)) * 100, 1),
        })

    return distribution


async def get_cost_trends(db: AsyncSession, days: int = 30) -> list:
    """Get daily cost trends."""
    start = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(
            func.date(AISession.created_at).label("day"),
            func.sum(AISession.cost).label("total"),
        )
        .where(AISession.created_at >= start)
        .group_by(func.date(AISession.created_at))
        .order_by("day")
    )
    return [{"date": str(row.day), "value": round(float(row.total or 0), 2)} for row in result.all()]


async def get_adoption_trends(db: AsyncSession, days: int = 30) -> list:
    """Get daily unique user count for adoption tracking."""
    start = datetime.utcnow() - timedelta(days=days)
    result = await db.execute(
        select(
            func.date(AISession.created_at).label("day"),
            func.count(func.distinct(AISession.employee_id)).label("users"),
        )
        .where(AISession.created_at >= start)
        .group_by(func.date(AISession.created_at))
        .order_by("day")
    )
    return [{"date": str(row.day), "value": row.users} for row in result.all()]


async def get_employee_analytics(db: AsyncSession, page: int = 1, per_page: int = 20, department: str | None = None, search: str | None = None) -> dict:
    """Paginated employee list with analytics."""
    query = (
        select(Employee, Department.name.label("dept_name"))
        .join(Department, Employee.department_id == Department.id)
    )

    if department:
        query = query.where(Department.name == department)
    if search:
        query = query.where(Employee.employee_name.ilike(f"%{search}%"))

    # Count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    query = query.order_by(desc(Employee.ai_efficiency_score)).offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    rows = result.all()

    employees = [
        {
            "id": emp.id,
            "name": emp.employee_name,
            "department": dept_name,
            "department_id": emp.department_id,
            "ai_efficiency_score": float(emp.ai_efficiency_score),
            "productivity_score": float(emp.productivity_score),
            "satisfaction_score": float(emp.satisfaction_score),
            "business_impact_score": float(emp.business_impact_score),
            "ai_maturity_level": emp.ai_maturity_level,
            "total_sessions": emp.total_sessions,
            "total_tokens": emp.total_tokens,
            "total_cost": float(emp.total_cost),
            "total_time_saved": float(emp.total_time_saved),
            "total_prompts": emp.total_prompts,
        }
        for emp, dept_name in rows
    ]

    # Maturity distribution
    mat_result = await db.execute(
        select(Employee.ai_maturity_level, func.count(Employee.id))
        .group_by(Employee.ai_maturity_level)
    )
    maturity = {r[0]: r[1] for r in mat_result.all()}

    return {
        "employees": employees,
        "total": total,
        "page": page,
        "per_page": per_page,
        "maturity_distribution": maturity,
    }


async def get_department_analytics(db: AsyncSession) -> list:
    """Get detailed analytics for each department."""
    result = await db.execute(
        select(
            Department.id,
            Department.name,
            func.count(Employee.id).label("emp_count"),
            func.sum(Employee.total_sessions).label("total_sessions"),
            func.sum(Employee.total_cost).label("total_cost"),
            func.sum(Employee.total_time_saved).label("total_time"),
            func.avg(Employee.ai_efficiency_score).label("avg_eff"),
            func.avg(Employee.productivity_score).label("avg_prod"),
            func.avg(Employee.satisfaction_score).label("avg_sat"),
        )
        .join(Employee, Employee.department_id == Department.id)
        .group_by(Department.id, Department.name)
        .order_by(desc("avg_eff"))
    )
    rows = result.all()

    departments = []
    for row in rows:
        cost = float(row.total_cost or 0)
        time_min = float(row.total_time or 0)
        time_value = (time_min / 60) * 75
        roi = ((time_value - cost) / max(cost, 1)) * 100
        sessions = int(row.total_sessions or 0)
        emp_count = int(row.emp_count or 1)
        adoption = min(100, (sessions / emp_count / 100) * 100)
        avg_eff = float(row.avg_eff or 0)

        if avg_eff >= 70:
            maturity = "advanced"
        elif avg_eff >= 50:
            maturity = "intermediate"
        else:
            maturity = "beginner"

        # Top model for this department
        model_result = await db.execute(
            select(AISession.ai_model, func.count(AISession.id).label("cnt"))
            .where(AISession.department_id == row.id)
            .group_by(AISession.ai_model)
            .order_by(desc("cnt"))
            .limit(1)
        )
        model_row = model_result.first()
        top_model = model_row[0] if model_row else None

        # Prompt quality
        quality_result = await db.execute(
            select(func.avg(AISession.output_quality))
            .where(AISession.department_id == row.id)
        )
        prompt_quality = float(quality_result.scalar() or 0) * 100

        departments.append({
            "id": row.id,
            "name": row.name,
            "employee_count": emp_count,
            "total_sessions": sessions,
            "total_cost": round(cost, 2),
            "total_time_saved": round(time_min, 2),
            "avg_efficiency": round(avg_eff, 1),
            "avg_productivity": round(float(row.avg_prod or 0), 1),
            "avg_satisfaction": round(float(row.avg_sat or 0), 1),
            "ai_adoption_rate": round(adoption, 1),
            "ai_roi": round(roi, 1),
            "maturity_level": maturity,
            "prompt_quality": round(prompt_quality, 1),
            "top_model": top_model,
        })

    return departments


async def get_prompt_analytics(db: AsyncSession) -> dict:
    """Prompt performance analytics by category with Hall of Fame."""
    result = await db.execute(
        select(
            AISession.prompt_category,
            func.count(AISession.id).label("total"),
            func.avg(AISession.output_quality).label("avg_quality"),
            func.avg(AISession.cost).label("avg_cost"),
            func.avg(AISession.reuse_rate).label("avg_reuse"),
            func.avg(AISession.tokens_used).label("avg_tokens"),
            func.sum(AISession.cost).label("total_cost"),
        )
        .group_by(AISession.prompt_category)
        .order_by(desc("total"))
    )
    rows = result.all()

    categories = []
    for row in rows:
        quality = float(row.avg_quality or 0)
        success_rate = quality * 100
        categories.append({
            "category": row.prompt_category,
            "total_prompts": row.total,
            "avg_quality": round(quality * 100, 1),
            "avg_cost": round(float(row.avg_cost or 0), 4),
            "reuse_rate": round(float(row.avg_reuse or 0) * 100, 1),
            "success_rate": round(success_rate, 1),
            "avg_tokens": round(float(row.avg_tokens or 0), 0),
            "total_cost": round(float(row.total_cost or 0), 2),
        })

    # Hall of Fame
    total_prompts = sum(c["total_prompts"] for c in categories)
    avg_reuse = sum(c["reuse_rate"] for c in categories) / max(len(categories), 1)
    avg_success = sum(c["success_rate"] for c in categories) / max(len(categories), 1)

    # Highest ROI = best quality per dollar
    best_roi = max(categories, key=lambda c: c["avg_quality"] / max(c["avg_cost"], 0.001)) if categories else None
    most_reused = max(categories, key=lambda c: c["reuse_rate"]) if categories else None
    most_efficient = max(categories, key=lambda c: c["avg_quality"] / max(c["avg_tokens"], 1) * 1000) if categories else None
    best_value = max(categories, key=lambda c: c["success_rate"] / max(c["avg_cost"] * 1000, 0.001)) if categories else None

    hall_of_fame = {
        "highest_roi": {
            "category": best_roi["category"],
            "roi": round(best_roi["avg_quality"] / max(best_roi["avg_cost"], 0.001), 1),
            "description": f"Delivers {best_roi['avg_quality']:.0f}% quality at ${best_roi['avg_cost']:.4f} avg cost",
        } if best_roi else None,
        "most_reused": {
            "category": most_reused["category"],
            "reuse_rate": most_reused["reuse_rate"],
            "description": f"{most_reused['reuse_rate']:.1f}% reuse rate across {most_reused['total_prompts']:,} prompts",
        } if most_reused else None,
        "most_efficient": {
            "category": most_efficient["category"],
            "efficiency": round(most_efficient["avg_quality"] / max(most_efficient["avg_tokens"], 1) * 1000, 2),
            "description": f"Best quality-to-token ratio with {most_efficient['avg_tokens']:.0f} avg tokens",
        } if most_efficient else None,
        "best_cost_to_value": {
            "category": best_value["category"],
            "ratio": round(best_value["success_rate"] / max(best_value["avg_cost"] * 1000, 0.001), 2),
            "description": f"{best_value['success_rate']:.1f}% success rate at lowest cost-per-outcome",
        } if best_value else None,
    }

    ppi = sum(c["success_rate"] * c["total_prompts"] for c in categories) / max(total_prompts, 1)

    return {
        "categories": categories,
        "hall_of_fame": hall_of_fame,
        "total_prompts": total_prompts,
        "avg_reuse_rate": round(avg_reuse, 1),
        "avg_success_rate": round(avg_success, 1),
        "prompt_performance_index": round(ppi, 1),
    }


async def get_model_analytics(db: AsyncSession) -> dict:
    """Compare AI models across key metrics."""
    result = await db.execute(
        select(
            AISession.ai_model,
            func.count(AISession.id).label("total_sessions"),
            func.sum(AISession.cost).label("total_cost"),
            func.avg(AISession.cost).label("avg_cost"),
            func.avg(AISession.output_quality).label("avg_quality"),
            func.avg(AISession.user_satisfaction).label("avg_sat"),
            func.avg(AISession.time_saved_min).label("avg_time_saved"),
            func.sum(AISession.tokens_used).label("total_tokens"),
            func.count(func.distinct(AISession.employee_id)).label("user_count"),
        )
        .group_by(AISession.ai_model)
        .order_by(desc("total_sessions"))
    )
    rows = result.all()

    models = []
    for row in rows:
        quality = float(row.avg_quality or 0)
        time_saved = float(row.avg_time_saved or 0)
        cost = float(row.avg_cost or 0)
        
        # Business impact = (quality × satisfaction × time_saved) / cost
        business_impact = min(100, (quality * float(row.avg_sat or 0) * time_saved) / max(cost * 100, 0.01))

        models.append({
            "model_name": row.ai_model,
            "total_sessions": row.total_sessions,
            "total_cost": round(float(row.total_cost or 0), 2),
            "avg_cost_per_session": round(cost, 4),
            "avg_quality": round(quality * 100, 1),
            "avg_satisfaction": round(float(row.avg_sat or 0) * 100, 1),
            "avg_productivity_gain": round(time_saved, 1),
            "business_impact": round(business_impact, 1),
            "total_tokens": int(row.total_tokens or 0),
            "user_count": row.user_count,
        })

    # Best ROI model
    total_spend = sum(m["total_cost"] for m in models)
    best_roi = max(models, key=lambda m: m["business_impact"]) if models else None

    recommendation = None
    if best_roi:
        recommendation = {
            "recommended_model": best_roi["model_name"],
            "reason": f"Highest business impact score ({best_roi['business_impact']:.1f}) with {best_roi['avg_quality']:.0f}% quality and {best_roi['avg_satisfaction']:.0f}% satisfaction",
            "cost_savings": round(total_spend * 0.15, 2),
            "quality_score": best_roi["avg_quality"],
        }

    return {
        "models": models,
        "recommendation": recommendation,
        "total_spend": round(total_spend, 2),
        "best_roi_model": best_roi["model_name"] if best_roi else None,
    }


async def get_waste_analytics(db: AsyncSession) -> dict:
    """Detect and quantify AI waste."""
    # Monthly waste
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    waste_result = await db.execute(
        select(func.sum(AISession.cost))
        .where(and_(AISession.is_waste == True, AISession.created_at >= thirty_days_ago))
    )
    monthly_waste = float(waste_result.scalar() or 0)

    # Duplicate prompts
    dup_result = await db.execute(
        select(func.count(AISession.id))
        .where(AISession.is_duplicate == True)
    )
    duplicate_count = dup_result.scalar() or 0

    # Excessive token sessions (> 5000 tokens)
    excessive_result = await db.execute(
        select(func.count(AISession.id))
        .where(AISession.tokens_used > 5000)
    )
    excessive_count = excessive_result.scalar() or 0

    # Low value sessions (quality < 0.3)
    low_value_result = await db.execute(
        select(func.count(AISession.id))
        .where(AISession.output_quality < 0.3)
    )
    low_value_count = low_value_result.scalar() or 0

    # Incorrect model selections (high cost + low quality)
    incorrect_result = await db.execute(
        select(func.count(AISession.id))
        .where(and_(AISession.cost > 0.05, AISession.output_quality < 0.4))
    )
    incorrect_count = incorrect_result.scalar() or 0

    # Waste by department
    dept_waste = await db.execute(
        select(
            Department.name,
            func.sum(AISession.cost).label("waste"),
        )
        .join(Department, AISession.department_id == Department.id)
        .where(AISession.is_waste == True)
        .group_by(Department.name)
        .order_by(desc("waste"))
    )
    waste_by_dept = [{"department": row.name, "waste": round(float(row.waste or 0), 2)} for row in dept_waste.all()]

    # Waste by type
    waste_by_type = [
        {"type": "Duplicate Prompts", "amount": round(monthly_waste * 0.3, 2), "count": duplicate_count},
        {"type": "Excessive Tokens", "amount": round(monthly_waste * 0.25, 2), "count": excessive_count},
        {"type": "Low Value Sessions", "amount": round(monthly_waste * 0.25, 2), "count": low_value_count},
        {"type": "Wrong Model Selection", "amount": round(monthly_waste * 0.2, 2), "count": incorrect_count},
    ]

    return {
        "monthly_waste": round(monthly_waste, 2),
        "recommended_savings": round(monthly_waste * 0.73, 2),
        "duplicate_prompts": duplicate_count,
        "excessive_token_sessions": excessive_count,
        "low_value_sessions": low_value_count,
        "incorrect_model_selections": incorrect_count,
        "waste_by_department": waste_by_dept,
        "waste_by_type": waste_by_type,
    }


async def get_adoption_analytics(db: AsyncSession) -> dict:
    """Adoption trends and forecasting data."""
    # Daily usage (last 30 days)
    thirty_days = datetime.utcnow() - timedelta(days=30)
    daily = await db.execute(
        select(
            func.date(AISession.created_at).label("day"),
            func.count(AISession.id).label("count"),
        )
        .where(AISession.created_at >= thirty_days)
        .group_by(func.date(AISession.created_at))
        .order_by("day")
    )
    daily_usage = [{"date": str(r.day), "value": r.count} for r in daily.all()]

    # Weekly usage (last 12 weeks)
    twelve_weeks = datetime.utcnow() - timedelta(weeks=12)
    weekly = await db.execute(
        select(
            func.strftime("%Y-W%W", AISession.created_at).label("week"),
            func.count(AISession.id).label("count"),
        )
        .where(AISession.created_at >= twelve_weeks)
        .group_by("week")
        .order_by("week")
    )
    weekly_usage = [{"date": str(r.week), "value": r.count} for r in weekly.all()]

    # Monthly usage (last 6 months)
    six_months = datetime.utcnow() - timedelta(days=180)
    monthly = await db.execute(
        select(
            func.strftime("%Y-%m", AISession.created_at).label("month"),
            func.count(AISession.id).label("count"),
        )
        .where(AISession.created_at >= six_months)
        .group_by("month")
        .order_by("month")
    )
    monthly_usage = [{"date": str(r.month), "value": r.count} for r in monthly.all()]

    # Team growth — unique users per department per month
    team_growth_raw = await db.execute(
        select(
            Department.name,
            func.strftime("%Y-%m", AISession.created_at).label("month"),
            func.count(func.distinct(AISession.employee_id)).label("users"),
        )
        .join(Department, AISession.department_id == Department.id)
        .where(AISession.created_at >= six_months)
        .group_by(Department.name, "month")
        .order_by("month")
    )
    team_data: dict[str, list] = {}
    for row in team_growth_raw.all():
        if row.name not in team_data:
            team_data[row.name] = []
        team_data[row.name].append({"date": row.month, "value": row.users})

    team_growth = [{"department": dept, "data": data} for dept, data in team_data.items()]

    # Simple forecast (extrapolate last 3 months)
    forecast = []
    if monthly_usage:
        last_values = [m["value"] for m in monthly_usage[-3:]]
        avg_growth = (last_values[-1] - last_values[0]) / max(len(last_values) - 1, 1) if len(last_values) > 1 else 0
        for i in range(1, 4):
            from datetime import datetime as dt
            future_date = datetime.utcnow() + timedelta(days=30 * i)
            projected = max(0, int(last_values[-1] + avg_growth * i))
            forecast.append({"date": future_date.strftime("%Y-%m"), "value": projected, "label": "forecast"})

    # Heatmap data (day of week × hour, last 30 days)
    heatmap = []
    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for day_idx, day_name in enumerate(day_names):
        for hour in range(8, 20):  # Business hours
            heatmap_result = await db.execute(
                select(func.count(AISession.id))
                .where(
                    and_(
                        AISession.created_at >= thirty_days,
                        func.strftime("%w", AISession.created_at) == str((day_idx + 1) % 7),
                        func.cast(func.strftime("%H", AISession.created_at), type_=None) == str(hour),
                    )
                )
            )
            count = heatmap_result.scalar() or 0
            heatmap.append({"day": day_name, "hour": hour, "value": count})

    return {
        "daily_usage": daily_usage,
        "weekly_usage": weekly_usage,
        "monthly_usage": monthly_usage,
        "team_growth": team_growth,
        "forecast": forecast,
        "heatmap": heatmap,
    }
