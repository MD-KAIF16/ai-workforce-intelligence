"""
Seed script: Creates demo users, departments, employees, and 100K+ AI session records.
Run: python -m seed_data
"""

import asyncio
import uuid
import random
from datetime import datetime, timedelta
from app.database import engine, async_session_factory, Base
from app.models import User, Department, Employee, AISession
from app.utils.security import hash_password

# ---- Configuration ----
DEPARTMENTS = ["Engineering", "Marketing", "Sales", "HR", "Operations"]
AI_MODELS = ["GPT-4", "Claude-3", "Gemini-Pro", "DeepSeek-V3", "Copilot"]
PROMPT_CATEGORIES = ["code", "writing", "analysis", "design", "research", "general"]

# Realistic per-department config
DEPT_PROFILES = {
    "Engineering": {
        "size": 150, "budget": 50000,
        "model_weights": [0.25, 0.25, 0.20, 0.15, 0.15],
        "category_weights": [0.45, 0.10, 0.20, 0.05, 0.10, 0.10],
        "avg_tokens": 2200, "avg_quality": 0.78, "avg_satisfaction": 0.80,
        "sessions_per_employee": (150, 350),
    },
    "Marketing": {
        "size": 80, "budget": 25000,
        "model_weights": [0.30, 0.30, 0.15, 0.05, 0.20],
        "category_weights": [0.05, 0.45, 0.15, 0.25, 0.05, 0.05],
        "avg_tokens": 1800, "avg_quality": 0.74, "avg_satisfaction": 0.82,
        "sessions_per_employee": (120, 280),
    },
    "Sales": {
        "size": 100, "budget": 30000,
        "model_weights": [0.35, 0.20, 0.20, 0.10, 0.15],
        "category_weights": [0.05, 0.35, 0.25, 0.05, 0.15, 0.15],
        "avg_tokens": 1500, "avg_quality": 0.72, "avg_satisfaction": 0.76,
        "sessions_per_employee": (100, 250),
    },
    "HR": {
        "size": 40, "budget": 12000,
        "model_weights": [0.25, 0.35, 0.20, 0.05, 0.15],
        "category_weights": [0.05, 0.40, 0.20, 0.10, 0.10, 0.15],
        "avg_tokens": 1400, "avg_quality": 0.70, "avg_satisfaction": 0.78,
        "sessions_per_employee": (80, 200),
    },
    "Operations": {
        "size": 60, "budget": 20000,
        "model_weights": [0.20, 0.20, 0.25, 0.20, 0.15],
        "category_weights": [0.15, 0.15, 0.35, 0.05, 0.15, 0.15],
        "avg_tokens": 1600, "avg_quality": 0.73, "avg_satisfaction": 0.77,
        "sessions_per_employee": (90, 220),
    },
}

# Model cost per 1K tokens
MODEL_COSTS = {
    "GPT-4": 0.03, "Claude-3": 0.025, "Gemini-Pro": 0.015,
    "DeepSeek-V3": 0.008, "Copilot": 0.02,
}

FIRST_NAMES = [
    "James", "Emma", "Liam", "Olivia", "Noah", "Ava", "William", "Sophia",
    "Benjamin", "Isabella", "Lucas", "Mia", "Henry", "Charlotte", "Alexander",
    "Amelia", "Daniel", "Harper", "Matthew", "Evelyn", "Joseph", "Abigail",
    "David", "Emily", "Samuel", "Elizabeth", "John", "Sofia", "Andrew", "Avery",
    "Ryan", "Ella", "Nathan", "Scarlett", "Tyler", "Grace", "Brandon", "Lily",
    "Aaron", "Chloe", "Kevin", "Victoria", "Jason", "Riley", "Justin", "Aria",
    "Brian", "Zoe", "Eric", "Nora", "Adam", "Hannah", "Steven", "Addison",
    "Carlos", "Luna", "Raj", "Priya", "Wei", "Mei", "Yuki", "Sakura",
    "Omar", "Fatima", "Diego", "Valentina", "Ivan", "Natasha", "Marcus", "Aisha",
]

LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
    "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
    "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
    "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen",
    "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera",
    "Campbell", "Mitchell", "Carter", "Roberts", "Patel", "Chen", "Kumar", "Singh",
    "Kim", "Park", "Tanaka", "Sato", "Mueller", "Schmidt", "Cohen", "Levy",
]


def generate_name():
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"


def calculate_maturity(efficiency: float) -> str:
    if efficiency >= 85:
        return "ai_champion"
    elif efficiency >= 70:
        return "power_user"
    elif efficiency >= 55:
        return "advanced"
    elif efficiency >= 35:
        return "intermediate"
    return "beginner"


async def seed():
    print("🧹 Dropping existing tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as session:
        print("🏗️  Creating departments...")
        departments = {}
        for dept_name in DEPARTMENTS:
            dept = Department(
                id=str(uuid.uuid4()),
                name=dept_name,
                budget=DEPT_PROFILES[dept_name]["budget"],
            )
            session.add(dept)
            departments[dept_name] = dept
        await session.flush()

        print("👤 Creating demo users...")
        # Admin
        admin_user = User(
            id=str(uuid.uuid4()),
            email="admin@aiworkforce.io",
            password_hash=hash_password("admin123"),
            name="Alex Rivera",
            role="admin",
            department_id=departments["Engineering"].id,
        )
        session.add(admin_user)

        # Manager
        manager_user = User(
            id=str(uuid.uuid4()),
            email="manager@aiworkforce.io",
            password_hash=hash_password("manager123"),
            name="Sarah Chen",
            role="manager",
            department_id=departments["Engineering"].id,
        )
        session.add(manager_user)

        # Employee
        employee_user = User(
            id=str(uuid.uuid4()),
            email="employee@aiworkforce.io",
            password_hash=hash_password("employee123"),
            name="Jordan Patel",
            role="employee",
            department_id=departments["Marketing"].id,
        )
        session.add(employee_user)
        await session.flush()

        # Create employee profiles for demo users
        for user_obj, dept_name in [
            (admin_user, "Engineering"),
            (manager_user, "Engineering"),
            (employee_user, "Marketing"),
        ]:
            emp = Employee(
                id=str(uuid.uuid4()),
                user_id=user_obj.id,
                department_id=departments[dept_name].id,
                employee_name=user_obj.name,
            )
            session.add(emp)
        await session.flush()

        print("👥 Creating employees and AI sessions...")
        total_sessions = 0
        start_date = datetime.utcnow() - timedelta(days=180)
        
        all_sessions = []

        for dept_name, profile in DEPT_PROFILES.items():
            dept = departments[dept_name]
            num_employees = profile["size"]

            for i in range(num_employees):
                # Create user
                user = User(
                    id=str(uuid.uuid4()),
                    email=f"{dept_name.lower()}.emp{i+1}@aiworkforce.io",
                    password_hash=hash_password("password123"),
                    name=generate_name(),
                    role="employee",
                    department_id=dept.id,
                )
                session.add(user)
                await session.flush()

                # Employee-level variation
                skill_level = random.gauss(0.5, 0.2)
                skill_level = max(0.1, min(0.95, skill_level))

                emp = Employee(
                    id=str(uuid.uuid4()),
                    user_id=user.id,
                    department_id=dept.id,
                    employee_name=user.name,
                )
                session.add(emp)
                await session.flush()

                # Generate sessions for this employee
                num_sessions = random.randint(*profile["sessions_per_employee"])
                emp_total_tokens = 0
                emp_total_cost = 0.0
                emp_total_time_saved = 0.0
                emp_total_quality = 0.0

                for _ in range(num_sessions):
                    # Model selection (weighted by department)
                    model = random.choices(AI_MODELS, weights=profile["model_weights"])[0]
                    category = random.choices(PROMPT_CATEGORIES, weights=profile["category_weights"])[0]

                    # Token count (varies by skill — skilled users use fewer tokens for same output)
                    base_tokens = int(random.gauss(profile["avg_tokens"], profile["avg_tokens"] * 0.3))
                    tokens = max(100, int(base_tokens * (1.3 - skill_level * 0.5)))

                    # Cost
                    cost = (tokens / 1000) * MODEL_COSTS[model]

                    # Quality (correlated with skill level)
                    quality = min(1.0, max(0.1, random.gauss(
                        profile["avg_quality"] * (0.7 + skill_level * 0.5), 0.12
                    )))

                    # Time saved (higher quality = more time saved)
                    time_saved = max(0.5, random.gauss(15 * quality * skill_level, 5))

                    # Satisfaction (correlated with quality and time saved)
                    satisfaction = min(1.0, max(0.1, random.gauss(
                        profile["avg_satisfaction"] * (0.6 + quality * 0.5), 0.1
                    )))

                    # Reuse rate
                    reuse_rate = min(1.0, max(0, random.gauss(skill_level * 0.5, 0.15)))

                    # Prompt length
                    prompt_length = max(10, int(random.gauss(200, 80)))

                    # Session duration
                    session_duration = max(1, random.gauss(tokens / 150, 3))

                    # Waste detection
                    is_duplicate = random.random() < 0.08
                    is_waste = is_duplicate or (quality < 0.3 and tokens > 3000) or random.random() < 0.05

                    # Random date in last 180 days (with increasing trend)
                    days_ago = random.triangular(0, 180, 30)  # Bias towards recent
                    session_date = start_date + timedelta(days=180 - days_ago, hours=random.randint(8, 18))

                    ai_session = AISession(
                        id=str(uuid.uuid4()),
                        employee_id=emp.id,
                        department_id=dept.id,
                        ai_model=model,
                        prompt_category=category,
                        prompt_length=prompt_length,
                        tokens_used=tokens,
                        cost=round(cost, 6),
                        time_saved_min=round(time_saved, 2),
                        output_quality=round(quality, 2),
                        reuse_rate=round(reuse_rate, 2),
                        user_satisfaction=round(satisfaction, 2),
                        session_duration_min=round(session_duration, 2),
                        is_duplicate=is_duplicate,
                        is_waste=is_waste,
                        created_at=session_date,
                    )
                    all_sessions.append(ai_session)

                    emp_total_tokens += tokens
                    emp_total_cost += cost
                    emp_total_time_saved += time_saved
                    emp_total_quality += quality

                # Update employee aggregates
                avg_quality = emp_total_quality / num_sessions if num_sessions > 0 else 0
                efficiency = min(100, max(0, skill_level * 100 * (0.6 + avg_quality * 0.4)))
                productivity = min(100, max(0, (emp_total_time_saved / num_sessions) * 8 if num_sessions > 0 else 0))
                
                emp.total_sessions = num_sessions
                emp.total_tokens = emp_total_tokens
                emp.total_cost = round(emp_total_cost, 4)
                emp.total_time_saved = round(emp_total_time_saved, 2)
                emp.total_prompts = num_sessions
                emp.ai_efficiency_score = round(efficiency, 2)
                emp.productivity_score = round(productivity, 2)
                emp.satisfaction_score = round(
                    min(100, max(0, random.gauss(profile["avg_satisfaction"] * 100 * (0.5 + skill_level * 0.6), 8))), 2
                )
                emp.business_impact_score = round(
                    min(100, max(0, efficiency * 0.3 + productivity * 0.3 + emp.satisfaction_score * 0.2 + (1 - emp_total_cost / max(1, emp_total_time_saved * 50)) * 20)), 2
                )
                emp.ai_maturity_level = calculate_maturity(efficiency)

                total_sessions += num_sessions

                # Batch add sessions
                if len(all_sessions) >= 5000:
                    session.add_all(all_sessions)
                    await session.flush()
                    all_sessions = []

            print(f"   ✅ {dept_name}: {profile['size']} employees created")

        # Add remaining sessions
        if all_sessions:
            session.add_all(all_sessions)
            await session.flush()

        await session.commit()

        print(f"\n🎉 Seeding complete!")
        print(f"   📊 Total AI sessions: {total_sessions:,}")
        print(f"   👥 Total employees: {sum(p['size'] for p in DEPT_PROFILES.values()) + 3}")
        print(f"   🏢 Departments: {len(DEPARTMENTS)}")
        print(f"\n   Demo accounts:")
        print(f"   🔑 Admin:    admin@aiworkforce.io    / admin123")
        print(f"   🔑 Manager:  manager@aiworkforce.io  / manager123")
        print(f"   🔑 Employee: employee@aiworkforce.io / employee123")


if __name__ == "__main__":
    asyncio.run(seed())
