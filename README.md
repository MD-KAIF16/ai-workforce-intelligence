# AI Workforce Intelligence

Enterprise AI Analytics & Workforce Intelligence Platform — measure, optimize, and improve AI adoption across your organization.

![Platform](https://img.shields.io/badge/Platform-SaaS-6366f1) ![Status](https://img.shields.io/badge/Status-Production_Ready-10b981) ![License](https://img.shields.io/badge/License-MIT-8b5cf6)

## Overview

AI Workforce Intelligence helps organizations answer critical questions about AI adoption:

- **Which employees use AI most effectively?** → Employee Intelligence with AI Maturity Levels
- **Which AI models generate the highest ROI?** → Model Intelligence with Recommendation Engine
- **Which prompts create the best outcomes?** → Prompt Intelligence with Hall of Fame
- **Which teams are wasting tokens?** → Waste Detection with Savings Calculator
- **How much money is AI saving?** → Executive Dashboard with ROI Analytics
- **What is the real ROI of AI adoption?** → Explainable ML Predictions with SHAP

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, TailwindCSS, Framer Motion, Recharts |
| Backend | FastAPI, Python, SQLAlchemy |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | NextAuth v5, JWT |
| ML | Pandas, NumPy, Scikit-Learn, XGBoost, SHAP |
| Reports | ReportLab (PDF) |

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Seed database (creates 100K+ AI sessions + demo users)
python -m seed_data

# (Optional) Train ML models
python -m app.ml.train

# Start server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@aiworkforce.io | admin123 |
| Manager | manager@aiworkforce.io | manager123 |
| Employee | employee@aiworkforce.io | employee123 |

## Architecture

```
├── frontend/          Next.js 15 Application
│   ├── src/app/       Pages (App Router)
│   ├── src/components/ Reusable components
│   ├── src/lib/       Utilities & API client
│   └── src/types/     TypeScript types
│
├── backend/           FastAPI Application
│   ├── app/routers/   API route handlers
│   ├── app/models/    SQLAlchemy ORM models
│   ├── app/schemas/   Pydantic response schemas
│   ├── app/services/  Business logic
│   ├── app/ml/        ML pipeline (train, predict, SHAP)
│   ├── app/middleware/ JWT auth, rate limiting
│   └── seed_data.py   Database seeding (100K+ records)
```

## Core Modules

1. **Executive Dashboard** — KPIs, trends, department rankings, maturity distribution
2. **Employee Intelligence** — AI maturity levels (Beginner → AI Champion), efficiency scores
3. **Team Intelligence** — Cross-department radar comparison, ROI leaderboard
4. **Prompt Intelligence** — Hall of Fame, category analytics, performance index
5. **AI Model Intelligence** — Model comparison, recommendation engine, business impact
6. **Waste Detection** — Duplicate prompts, excessive tokens, savings calculator
7. **AI Adoption** — Usage trends, team growth, forecasting, usage heatmap
8. **Reports** — Executive PDF generation via ReportLab

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | JWT authentication |
| GET | `/api/dashboard` | Executive KPIs & trends |
| GET | `/api/employees` | Employee analytics (paginated) |
| GET | `/api/departments` | Department analytics |
| GET | `/api/prompts` | Prompt intelligence + Hall of Fame |
| GET | `/api/models` | AI model comparison |
| GET | `/api/waste` | Waste detection |
| GET | `/api/adoption` | Adoption trends |
| GET | `/api/predictions` | ML predictions with SHAP |
| GET | `/api/reports/executive` | PDF report download |

## ML Pipeline

- **Models**: Random Forest, XGBoost (primary), Gradient Boosting
- **Targets**: AI Efficiency Score, Business Impact Score
- **Features**: 14 engineered features including cost_efficiency, prompt_efficiency, productivity_ratio
- **Explainability**: SHAP TreeExplainer on every prediction
- **Dataset**: 100K+ synthetic records with realistic business logic

## Security

- JWT Authentication with role-based access control
- Input validation via Pydantic v2
- SQL injection protection via SQLAlchemy ORM
- CORS configuration
- Parameterized queries
