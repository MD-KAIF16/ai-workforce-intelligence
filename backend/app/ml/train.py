"""
ML Training Pipeline — Train Random Forest, XGBoost, and Gradient Boosting models.
Evaluates with SHAP explanations. Predicts AI efficiency and business impact.

Run: python -m app.ml.train
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import LabelEncoder
from xgboost import XGBRegressor
import shap
import warnings
warnings.filterwarnings("ignore")


MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def generate_training_data(n_samples: int = 100000) -> pd.DataFrame:
    """Generate realistic synthetic training data."""
    np.random.seed(42)
    
    departments = ["Engineering", "Marketing", "Sales", "HR", "Operations"]
    models = ["GPT-4", "Claude-3", "Gemini-Pro", "DeepSeek-V3", "Copilot"]
    categories = ["code", "writing", "analysis", "design", "research", "general"]
    
    # Department-specific profiles
    dept_profiles = {
        "Engineering": {"token_mean": 2200, "quality_mean": 0.78, "cost_mult": 1.2},
        "Marketing": {"token_mean": 1800, "quality_mean": 0.74, "cost_mult": 1.0},
        "Sales": {"token_mean": 1500, "quality_mean": 0.72, "cost_mult": 0.9},
        "HR": {"token_mean": 1400, "quality_mean": 0.70, "cost_mult": 0.8},
        "Operations": {"token_mean": 1600, "quality_mean": 0.73, "cost_mult": 0.95},
    }
    
    model_costs = {"GPT-4": 0.03, "Claude-3": 0.025, "Gemini-Pro": 0.015, "DeepSeek-V3": 0.008, "Copilot": 0.02}
    
    data = []
    for _ in range(n_samples):
        dept = np.random.choice(departments, p=[0.30, 0.20, 0.22, 0.10, 0.18])
        profile = dept_profiles[dept]
        model = np.random.choice(models)
        category = np.random.choice(categories)
        
        # Core features
        prompt_length = max(10, int(np.random.normal(200, 80)))
        tokens_used = max(100, int(np.random.normal(profile["token_mean"], profile["token_mean"] * 0.3)))
        cost = (tokens_used / 1000) * model_costs[model] * profile["cost_mult"]
        
        # Quality (influenced by prompt length and department)
        quality = np.clip(np.random.normal(profile["quality_mean"], 0.12), 0.1, 1.0)
        satisfaction = np.clip(np.random.normal(quality * 0.95 + 0.05, 0.1), 0.1, 1.0)
        reuse_rate = np.clip(np.random.normal(0.3, 0.15), 0, 1.0)
        
        # Time saved (correlated with quality)
        time_saved = max(0.5, np.random.normal(15 * quality, 5))
        session_duration = max(1, np.random.normal(tokens_used / 150, 3))
        
        # Feature-engineered targets
        cost_efficiency = time_saved * 50 / max(cost, 0.001)  # Value of time / cost
        prompt_efficiency = quality * reuse_rate / max(tokens_used / 1000, 0.1)
        productivity_ratio = time_saved / max(session_duration, 0.1)
        
        # Target: AI efficiency score (0-100)
        efficiency_score = np.clip(
            quality * 30 + satisfaction * 20 + reuse_rate * 15 + 
            productivity_ratio * 10 + (1 - cost / max(time_saved, 1)) * 15 +
            np.random.normal(0, 3),
            0, 100
        )
        
        # Business impact score
        business_impact = np.clip(
            efficiency_score * 0.35 + 
            (time_saved * 50 - cost) / 100 * 0.3 +
            satisfaction * 20 +
            np.random.normal(0, 2),
            0, 100
        )
        
        data.append({
            "department": dept,
            "ai_model": model,
            "prompt_category": category,
            "prompt_length": prompt_length,
            "tokens_used": tokens_used,
            "cost": round(cost, 6),
            "time_saved": round(time_saved, 2),
            "output_quality": round(quality, 3),
            "reuse_rate": round(reuse_rate, 3),
            "user_satisfaction": round(satisfaction, 3),
            "session_duration": round(session_duration, 2),
            "cost_efficiency": round(cost_efficiency, 2),
            "prompt_efficiency": round(prompt_efficiency, 4),
            "productivity_ratio": round(productivity_ratio, 2),
            "efficiency_score": round(efficiency_score, 2),
            "business_impact": round(business_impact, 2),
        })
    
    return pd.DataFrame(data)


def prepare_features(df: pd.DataFrame):
    """Encode categorical features and prepare X, y."""
    le_dept = LabelEncoder()
    le_model = LabelEncoder()
    le_cat = LabelEncoder()
    
    df_encoded = df.copy()
    df_encoded["department"] = le_dept.fit_transform(df["department"])
    df_encoded["ai_model"] = le_model.fit_transform(df["ai_model"])
    df_encoded["prompt_category"] = le_cat.fit_transform(df["prompt_category"])
    
    feature_cols = [
        "department", "ai_model", "prompt_category", "prompt_length",
        "tokens_used", "cost", "time_saved", "output_quality",
        "reuse_rate", "user_satisfaction", "session_duration",
        "cost_efficiency", "prompt_efficiency", "productivity_ratio",
    ]
    
    X = df_encoded[feature_cols]
    y_efficiency = df_encoded["efficiency_score"]
    y_impact = df_encoded["business_impact"]
    
    return X, y_efficiency, y_impact, le_dept, le_model, le_cat, feature_cols


def train_and_evaluate():
    """Train 3 model types, evaluate, and save the best."""
    print("📊 Generating training data (10K records)...")
    df = generate_training_data(10000)
    print(f"   Dataset shape: {df.shape}")
    
    print("\n🔧 Preparing features...")
    X, y_efficiency, y_impact, le_dept, le_model, le_cat, feature_cols = prepare_features(df)
    
    X_train, X_test, y_train_eff, y_test_eff = train_test_split(X, y_efficiency, test_size=0.2, random_state=42)
    _, _, y_train_imp, y_test_imp = train_test_split(X, y_impact, test_size=0.2, random_state=42)
    
    print(f"   Train: {X_train.shape[0]:,} | Test: {X_test.shape[0]:,}")
    
    # ---- Train models for Efficiency Score ----
    models = {
        "Random Forest": RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42, n_jobs=1),
        "XGBoost": XGBRegressor(n_estimators=100, max_depth=6, learning_rate=0.1, random_state=42, verbosity=0, n_jobs=1),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=100, max_depth=6, learning_rate=0.1, random_state=42),
    }
    
    results = {}
    best_model = None
    best_score = -1
    
    print("\n🏋️ Training models for Efficiency Score...")
    for name, model in models.items():
        print(f"\n   Training {name}...")
        model.fit(X_train, y_train_eff)
        
        # Evaluate
        y_pred = model.predict(X_test)
        mae = mean_absolute_error(y_test_eff, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test_eff, y_pred))
        r2 = r2_score(y_test_eff, y_pred)
        
        # Cross-validation
        cv_scores = cross_val_score(model, X_train, y_train_eff, cv=5, scoring="r2")
        
        results[name] = {
            "mae": round(mae, 4),
            "rmse": round(rmse, 4),
            "r2": round(r2, 4),
            "cv_mean": round(cv_scores.mean(), 4),
            "cv_std": round(cv_scores.std(), 4),
        }
        
        print(f"   ✅ {name}: MAE={mae:.4f}, RMSE={rmse:.4f}, R²={r2:.4f}, CV={cv_scores.mean():.4f}±{cv_scores.std():.4f}")
        
        if r2 > best_score:
            best_score = r2
            best_model = (name, model)
    
    # ---- Train Business Impact Model (XGBoost) ----
    print("\n🎯 Training Business Impact model (XGBoost)...")
    impact_model = XGBRegressor(n_estimators=200, max_depth=8, learning_rate=0.1, random_state=42, verbosity=0)
    impact_model.fit(X_train, y_train_imp)
    y_pred_imp = impact_model.predict(X_test)
    impact_r2 = r2_score(y_test_imp, y_pred_imp)
    print(f"   ✅ Impact Model: R²={impact_r2:.4f}")
    
    # ---- SHAP Explainability ----
    print("\n🔍 Computing SHAP values...")
    best_name, best_ml = best_model
    explainer = shap.TreeExplainer(best_ml)
    shap_values = explainer.shap_values(X_test[:500])  # Sample for speed
    
    # Feature importance
    feature_importance = pd.DataFrame({
        "feature": feature_cols,
        "importance": np.abs(shap_values).mean(axis=0),
    }).sort_values("importance", ascending=False)
    
    print("\n📊 Top Features (SHAP):")
    for _, row in feature_importance.head(10).iterrows():
        print(f"   {row['feature']}: {row['importance']:.4f}")
    
    # ---- Save ----
    print(f"\n💾 Saving best model ({best_name})...")
    joblib.dump(best_ml, os.path.join(MODELS_DIR, "efficiency_model.joblib"))
    joblib.dump(impact_model, os.path.join(MODELS_DIR, "impact_model.joblib"))
    joblib.dump(explainer, os.path.join(MODELS_DIR, "shap_explainer.joblib"))
    joblib.dump(le_dept, os.path.join(MODELS_DIR, "le_dept.joblib"))
    joblib.dump(le_model, os.path.join(MODELS_DIR, "le_model.joblib"))
    joblib.dump(le_cat, os.path.join(MODELS_DIR, "le_cat.joblib"))
    joblib.dump(feature_cols, os.path.join(MODELS_DIR, "feature_cols.joblib"))
    
    # Save results
    with open(os.path.join(MODELS_DIR, "training_results.json"), "w") as f:
        json.dump({
            "best_model": best_name,
            "model_results": results,
            "impact_r2": round(impact_r2, 4),
            "feature_importance": feature_importance.to_dict(orient="records"),
        }, f, indent=2)
    
    print(f"\n🎉 Training complete!")
    print(f"   Best model: {best_name} (R²={best_score:.4f})")
    print(f"   Artifacts saved to: {MODELS_DIR}")
    
    return results


if __name__ == "__main__":
    train_and_evaluate()
