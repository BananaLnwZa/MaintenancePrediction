from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import mlflow
import os
from dotenv import load_dotenv
import mlflow.sklearn

load_dotenv()
app = FastAPI()

# ----------------------
# Load Model
# ----------------------
mlflow.set_tracking_uri(os.getenv("MLFLOW_TRACKING_URI"))
model = mlflow.sklearn.load_model("models:/PredictiveMaintenanceMLP@production")


# ----------------------
# Request Schema
# ----------------------
class PredictionRequest(BaseModel):
    machineId: str
    daysAhead: int
    airTemp: float
    processTemp: float
    rpm: float
    torque: float
    toolWear: float
    type: str  # L / M / H


# ----------------------
# Helper
# ----------------------
def calculate_risk(prob):
    return round((1 - prob[0]) * 100, 2)


def get_risk_level(score):
    if score < 40:
        return "Low"
    elif score < 70:
        return "Medium"
    return "High"


def get_recommendation(class_id):
    mapping = {
        1: "Replace Tool (TWF)",
        2: "Check Cooling System (HDF)",
        3: "Inspect Power System (PWF)",
        4: "Reduce Load (OSF)",
        5: "General Inspection (RNF)"
    }
    return mapping.get(class_id, "Normal Operation")


# ----------------------
# Endpoint
# ----------------------
@app.post("/predict")
def predict(request: PredictionRequest):

    if request.daysAhead <= 0:
        raise HTTPException(status_code=400, detail="daysAhead must be > 0")

    type_mapping = {"L": 0, "M": 1, "H": 2}

    base_data = {
        "Type": type_mapping.get(request.type, 0),
        "Air_temperature_K": request.airTemp,
        "Process_temperature_K": request.processTemp,
        "Rotational_speed_rpm": request.rpm,
        "Torque_Nm": request.torque,
        "Tool_wear_min": request.toolWear,
    }

    df = pd.DataFrame([base_data])

    df["Power"] = df["Rotational_speed_rpm"] * df["Torque_Nm"]
    df["Temp_diff"] = df["Process_temperature_K"] - df["Air_temperature_K"]

    trend = []
    weeks = max(1, request.daysAhead // 7)

    for week in range(1, weeks + 1):
        simulated = df.copy()
        simulated["Tool_wear_min"] += week * 7 * 5

        features = simulated[
            ['Type', 'Air_temperature_K', 'Process_temperature_K',
             'Rotational_speed_rpm', 'Torque_Nm',
             'Tool_wear_min', 'Power', 'Temp_diff']
        ]

        prediction = model.predict(features)[0]
        probabilities = model.predict_proba(features)[0]

        risk = calculate_risk(probabilities)
        trend.append(risk)

    final_prob = probabilities
    final_pred = int(prediction)

    return {
        "machineId": request.machineId,
        "riskScore": trend[-1],
        "riskLevel": get_risk_level(trend[-1]),
        "trend": trend,
        "failureProbabilities": {
            "No Failure": round(final_prob[0] * 100, 2),
            "TWF": round(final_prob[1] * 100, 2),
            "HDF": round(final_prob[2] * 100, 2),
            "PWF": round(final_prob[3] * 100, 2),
            "OSF": round(final_prob[4] * 100, 2),
            "RNF": round(final_prob[5] * 100, 2)
        },
        "predictedFailureType": final_pred,
        "recommendation": get_recommendation(final_pred)
    }


# ----------------------
# Model Metrics from MLflow
# ----------------------
@app.get("/model-metrics")
def get_model_metrics():
    """
    ดึง metrics ของ model@production จาก MLflow Tracking Server
    คืนค่า accuracy, precision, recall, f1 และ metadata อื่นๆ
    """
    try:
        client = mlflow.tracking.MlflowClient()

        # หา model version ที่ alias = production
        mv = client.get_model_version_by_alias("PredictiveMaintenanceMLP", "production")
        run_id = mv.run_id

        # ดึง metrics จาก run นั้น
        run = client.get_run(run_id)
        metrics = run.data.metrics
        params = run.data.params
        tags = run.data.tags

        # รองรับทั้ง key แบบ prefix และไม่มี prefix
        def get_metric(keys):
            for k in keys:
                if k in metrics:
                    return round(metrics[k] * 100, 2)
            return None

        accuracy  = get_metric(["accuracy", "test_accuracy", "val_accuracy"])
        precision = get_metric(["precision", "test_precision", "val_precision", "weighted_precision"])
        recall    = get_metric(["recall", "test_recall", "val_recall", "weighted_recall"])
        f1        = get_metric(["f1", "f1_score", "test_f1", "val_f1", "weighted_f1"])

        return {
            "modelName": "PredictiveMaintenanceMLP",
            "version": mv.version,
            "runId": run_id,
            "metrics": {
                "accuracy":  accuracy,
                "precision": precision,
                "recall":    recall,
                "f1":        f1,
            },
            "params": params,
            "tags": {k: v for k, v in tags.items() if not k.startswith("mlflow.")},
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"MLflow error: {str(e)}")


# ----------------------
# Full Report Data (metrics + feature importance) from MLflow
# ----------------------
@app.get("/model-report")
def get_model_report():
    """
    คืนค่า metrics + feature importance สำหรับหน้า Report
    - metrics: accuracy, precision, recall, f1, version, runId, params, tags
    - featureImportance: รายการ feature กับ importance score (%)
    """
    try:
        client = mlflow.tracking.MlflowClient()
        mv = client.get_model_version_by_alias("PredictiveMaintenanceMLP", "production")
        run_id = mv.run_id
        run = client.get_run(run_id)
        raw_metrics = run.data.metrics
        params = run.data.params
        tags = run.data.tags

        def get_metric(keys):
            for k in keys:
                if k in raw_metrics:
                    return round(raw_metrics[k] * 100, 2)
            return None

        metrics = {
            "accuracy":  get_metric(["accuracy", "test_accuracy", "val_accuracy"]),
            "precision": get_metric(["precision", "test_precision", "val_precision", "weighted_precision"]),
            "recall":    get_metric(["recall", "test_recall", "val_recall", "weighted_recall"]),
            "f1":        get_metric(["f1", "f1_score", "test_f1", "val_f1", "weighted_f1"]),
        }

        # Feature importance จาก model (ถ้าเป็น MLP จะไม่มี feature_importances_ โดยตรง
        # ใช้ permutation importance หรือ coef_ แทน หรือดึงจาก MLflow artifact)
        feature_names = [
            "Tool_wear_min", "Torque_Nm", "Process_temperature_K",
            "Rotational_speed_rpm", "Air_temperature_K", "Type",
            "Power", "Temp_diff"
        ]

        feature_importance = []

        # ลองดึง feature importance จาก MLflow metrics ก่อน
        importance_from_mlflow = []
        for feat in feature_names:
            key = f"importance_{feat}"
            if key in raw_metrics:
                importance_from_mlflow.append({
                    "feature": feat,
                    "importance": round(raw_metrics[key] * 100, 4)
                })

        if importance_from_mlflow:
            # normalize ให้รวมเป็น 100%
            total = sum(f["importance"] for f in importance_from_mlflow)
            feature_importance = [
                {**f, "importance": round(f["importance"] / total * 100, 2)}
                for f in sorted(importance_from_mlflow, key=lambda x: -x["importance"])
            ]
        else:
            # fallback: ใช้ค่าประมาณจาก coef_ magnitude ของ MLP layer แรก
            try:
                import numpy as np
                first_layer = np.abs(model.coefs_[0])
                importance_raw = first_layer.sum(axis=1)
                importance_pct = (importance_raw / importance_raw.sum() * 100)
                feature_importance = sorted(
                    [
                        {"feature": feature_names[i], "importance": round(float(importance_pct[i]), 2)}
                        for i in range(min(len(feature_names), len(importance_pct)))
                    ],
                    key=lambda x: -x["importance"]
                )
            except Exception:
                # ถ้า fallback ล้มเหลวด้วย ส่ง empty list
                feature_importance = []

        return {
            "modelName": "PredictiveMaintenanceMLP",
            "version": mv.version,
            "runId": run_id,
            "metrics": metrics,
            "params": params,
            "tags": {k: v for k, v in tags.items() if not k.startswith("mlflow.")},
            "featureImportance": feature_importance,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"MLflow error: {str(e)}")

