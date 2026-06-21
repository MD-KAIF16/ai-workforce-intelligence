"""ML Prediction service — inference with SHAP explanations."""

import os
import joblib
import numpy as np
import pandas as pd
from typing import Optional

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")


def _load_model(name: str):
    path = os.path.join(MODELS_DIR, name)
    if os.path.exists(path):
        return joblib.load(path)
    return None


def predict_employee(
    department: str,
    ai_model: str,
    prompt_category: str,
    prompt_length: float,
    tokens_used: float,
    cost: float,
    time_saved: float,
    output_quality: float,
    reuse_rate: float,
    user_satisfaction: float,
    session_duration: float,
) -> Optional[dict]:
    """Predict efficiency + business impact with SHAP explanations."""
    
    efficiency_model = _load_model("efficiency_model.joblib")
    impact_model = _load_model("impact_model.joblib")
    explainer = _load_model("shap_explainer.joblib")
    le_dept = _load_model("le_dept.joblib")
    le_model = _load_model("le_model.joblib")
    le_cat = _load_model("le_cat.joblib")
    feature_cols = _load_model("feature_cols.joblib")
    
    if not all([efficiency_model, impact_model, le_dept, le_model, le_cat, feature_cols]):
        return None
    
    # Feature engineering
    cost_efficiency = time_saved * 50 / max(cost, 0.001)
    prompt_efficiency = output_quality * reuse_rate / max(tokens_used / 1000, 0.1)
    productivity_ratio = time_saved / max(session_duration, 0.1)
    
    # Encode categoricals
    try:
        dept_encoded = le_dept.transform([department])[0]
    except ValueError:
        dept_encoded = 0
    try:
        model_encoded = le_model.transform([ai_model])[0]
    except ValueError:
        model_encoded = 0
    try:
        cat_encoded = le_cat.transform([prompt_category])[0]
    except ValueError:
        cat_encoded = 0
    
    features = pd.DataFrame([{
        "department": dept_encoded,
        "ai_model": model_encoded,
        "prompt_category": cat_encoded,
        "prompt_length": prompt_length,
        "tokens_used": tokens_used,
        "cost": cost,
        "time_saved": time_saved,
        "output_quality": output_quality,
        "reuse_rate": reuse_rate,
        "user_satisfaction": user_satisfaction,
        "session_duration": session_duration,
        "cost_efficiency": cost_efficiency,
        "prompt_efficiency": prompt_efficiency,
        "productivity_ratio": productivity_ratio,
    }])
    
    # Predict
    predicted_efficiency = float(np.clip(efficiency_model.predict(features)[0], 0, 100))
    predicted_impact = float(np.clip(impact_model.predict(features)[0], 0, 100))
    
    # Predicted cost & savings
    predicted_monthly_cost = cost * 22  # ~22 working days
    optimal_cost = predicted_monthly_cost * (predicted_efficiency / 100)
    predicted_savings = max(0, predicted_monthly_cost - optimal_cost)
    
    # Predicted productivity gain
    predicted_productivity = min(100, productivity_ratio * 10)
    
    # Maturity level
    if predicted_efficiency >= 85:
        maturity = "ai_champion"
    elif predicted_efficiency >= 70:
        maturity = "power_user"
    elif predicted_efficiency >= 55:
        maturity = "advanced"
    elif predicted_efficiency >= 35:
        maturity = "intermediate"
    else:
        maturity = "beginner"
    
    # SHAP explanation
    shap_explanation = []
    if explainer:
        try:
            shap_values = explainer.shap_values(features)
            for i, col in enumerate(feature_cols):
                impact = float(shap_values[0][i])
                if abs(impact) > 0.01:
                    shap_explanation.append({
                        "feature": col,
                        "value": round(float(features[col].iloc[0]), 4),
                        "impact": "positive" if impact > 0 else "negative",
                        "magnitude": round(abs(impact), 4),
                    })
            shap_explanation.sort(key=lambda x: x["magnitude"], reverse=True)
            shap_explanation = shap_explanation[:5]  # Top 5
        except Exception:
            pass
    
    # Recommend best model
    model_recommendations = {
        "code": "Copilot",
        "writing": "Claude-3",
        "analysis": "GPT-4",
        "design": "Claude-3",
        "research": "Gemini-Pro",
        "general": "GPT-4",
    }
    recommended = model_recommendations.get(prompt_category, "GPT-4")
    
    return {
        "predicted_efficiency": round(predicted_efficiency, 2),
        "predicted_productivity": round(predicted_productivity, 2),
        "predicted_monthly_cost": round(predicted_monthly_cost, 2),
        "predicted_cost_savings": round(predicted_savings, 2),
        "predicted_productivity_gain": round(predicted_productivity, 2),
        "business_impact_score": round(predicted_impact, 2),
        "recommended_model": recommended,
        "ai_maturity_level": maturity,
        "confidence": round(min(0.95, predicted_efficiency / 100 * 0.9 + 0.1), 4),
        "shap_explanation": shap_explanation,
    }
