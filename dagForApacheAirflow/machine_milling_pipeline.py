from datetime import datetime
import pendulum
from airflow import DAG
from airflow.operators.python import PythonOperator

import os
import io
import shutil
import subprocess
import json
import joblib
import mlflow
import mlflow.sklearn
from mlflow.tracking import MlflowClient
from sklearn.pipeline import Pipeline

import kagglehub
from kagglehub import KaggleDatasetAdapter
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sqlalchemy import create_engine

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from imblearn.over_sampling import SMOTE

# ===============================
# DATABASE CONFIG
# ===============================
RAW_CONN = "mysql+pymysql://root:1234@172.20.176.1:3306/raw"
PRESENTATION_CONN = "mysql+pymysql://root:1234@172.20.176.1:3306/presentation"
PREDICTION_CONN = "mysql+pymysql://root:1234@172.20.176.1:3306/prediction"

FINAL_REPORT_DIR = "/home/banana/airflow_project/reports"

# ===============================
# TRAIN CONFIG
# ===============================
ML_SCRIPT = "/home/banana/airflow/dags/ml_script/mlp_training.py"

OUTPUT_DIR = "/home/banana/airflow_project/mlp_model"
MODEL_PATH = f"{OUTPUT_DIR}/model/mlp_model.pkl"
SCALER_PATH = f"{OUTPUT_DIR}/model/scaler.pkl"
METRIC_PATH = f"{OUTPUT_DIR}/result/metrics.json"

MLFLOW_TRACKING_URI = "http://127.0.0.1:5000"
EXPERIMENT_NAME = "mlp_training_pipeline"


# =========================================================
# TASK 1: EXTRACT → RAW
# =========================================================
def extract_and_load():

    os.environ["KAGGLE_USERNAME"] = "ratlitajuntima"
    os.environ["KAGGLE_KEY"] = "KGAT_4d8acbaafef6ef255e4f630906ca0c51"

    df = kagglehub.load_dataset(
        KaggleDatasetAdapter.PANDAS,
        "stephanmatzka/predictive-maintenance-dataset-ai4i-2020",
        path="ai4i2020.csv"
    )

    engine = create_engine(RAW_CONN)
    df.to_sql("predictive_maintenance", engine, if_exists="replace", index=False)

    print("Raw load complete.")


# =========================================================
# TASK 2: CLEAN → PRESENTATION
# =========================================================
def clean_to_presentation():

    engine_raw = create_engine(RAW_CONN)
    df = pd.read_sql("SELECT * FROM predictive_maintenance", engine_raw)

    df = df.dropna()
    df = df.drop_duplicates()
    df = df.drop(columns=['UDI'])

    df.columns = (
        df.columns
        .str.strip()
        .str.replace(" ", "_")
        .str.replace("[", "", regex=False)
        .str.replace("]", "", regex=False)
        .str.replace("/", "_")
        .str.replace("-", "_")
    )

    engine_presentation = create_engine(PRESENTATION_CONN)
    df.to_sql("cleaned_maintenance", engine_presentation, if_exists="replace", index=False)

    print("Saved to presentation schema.")


# =========================================================
# TASK 3: TRANSFORM → PREDICTION
# =========================================================
def transform_to_prediction():

    engine = create_engine(PRESENTATION_CONN)
    df = pd.read_sql("SELECT * FROM cleaned_maintenance", engine)

    df = df.drop(columns=['Product_ID'])

    df['Power'] = df['Torque_Nm'] * df['Rotational_speed_rpm']
    df['Temp_diff'] = df['Process_temperature_K'] - df['Air_temperature_K']
    df['Type'] = df['Type'].map({'L': 0, 'M': 1, 'H': 2})

    df['Failure_Type'] = 0
    df.loc[df['TWF'] == 1, 'Failure_Type'] = 1
    df.loc[df['HDF'] == 1, 'Failure_Type'] = 2
    df.loc[df['PWF'] == 1, 'Failure_Type'] = 3
    df.loc[df['OSF'] == 1, 'Failure_Type'] = 4
    df.loc[df['RNF'] == 1, 'Failure_Type'] = 5

    leakage_cols = ['Machine_failure', 'TWF', 'HDF', 'PWF', 'OSF', 'RNF', 'Failure_Type']
    X = df.drop(columns=leakage_cols)
    y = df['Failure_Type']

    # -------- 80 / 10 / 10 SPLIT --------
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.5, random_state=42, stratify=y_temp
    )

    # -------- SMOTE ONLY TRAIN --------
    smote = SMOTE(k_neighbors=3, random_state=42)
    X_resampled, y_resampled = smote.fit_resample(X_train, y_train)

    X_resampled = pd.DataFrame(X_resampled, columns=X.columns)

    # -------- SCALE AFTER SMOTE --------
    scaler = StandardScaler()
    cols_to_scale = [
        'Air_temperature_K',
        'Process_temperature_K',
        'Rotational_speed_rpm',
        'Torque_Nm',
        'Tool_wear_min',
        'Power',
        'Temp_diff'
    ]

    X_resampled.loc[:, cols_to_scale] = scaler.fit_transform(X_resampled[cols_to_scale])

    df_prediction = X_resampled.copy()
    df_prediction['Failure_Type'] = y_resampled

    engine_prediction = create_engine(PREDICTION_CONN)
    df_prediction.to_sql("model_dataset", engine_prediction, if_exists="replace", index=False)

    print("Saved to prediction schema.")


# =========================================================
# TASK 4: DATA QUALITY REPORT
# =========================================================
def final_data_quality_report():

    if os.path.exists(FINAL_REPORT_DIR):
        shutil.rmtree(FINAL_REPORT_DIR)

    before_dir = f"{FINAL_REPORT_DIR}/before"
    after_dir = f"{FINAL_REPORT_DIR}/after"
    os.makedirs(before_dir, exist_ok=True)
    os.makedirs(after_dir, exist_ok=True)

    # =====================================================
    # BEFORE CLEANSING (raw schema)
    # =====================================================
    engine_pre = create_engine(RAW_CONN)
    df_before = pd.read_sql("SELECT * FROM predictive_maintenance", engine_pre)
    df_before.columns = (
        df_before.columns
        .str.strip()
        .str.replace(" ", "_")
        .str.replace("[", "", regex=False)
        .str.replace("]", "", regex=False)
        .str.replace("/", "_")
        .str.replace("-", "_")
    )

    # ---------- info ----------
    buffer = io.StringIO()
    df_before.info(buf=buffer)
    with open(f"{before_dir}/info.txt", "w") as f:
        f.write(buffer.getvalue())

    # ---------- statistics ----------
    df_before.describe(include="all").to_csv(f"{before_dir}/statistics.csv")

    # ---------- missing / duplicate ----------
    df_before.isnull().sum().to_csv(f"{before_dir}/missing.csv")
    pd.DataFrame({"duplicates":[df_before.duplicated().sum()]}).to_csv(f"{before_dir}/duplicate.csv")

    # ---------- class balance ----------
    plt.figure(figsize=(6,4))
    sns.countplot(x='Machine_failure', data=df_before)
    plt.title("Class Balance BEFORE Transform")
    plt.savefig(f"{before_dir}/class_balance.png")
    plt.close()


    # =====================================================
    # AFTER TRANSFORM (prediction schema / SMOTE)
    # =====================================================
    engine_pred = create_engine(PREDICTION_CONN)
    df_after = pd.read_sql("SELECT * FROM model_dataset", engine_pred)

    X = df_after.drop(columns=['Failure_Type'])
    y = df_after['Failure_Type']

    # ---------- info ----------
    buffer = io.StringIO()
    df_after.info(buf=buffer)
    with open(f"{after_dir}/info.txt", "w") as f:
        f.write(buffer.getvalue())

    # ---------- statistics ----------
    df_after.describe(include="all").to_csv(f"{after_dir}/statistics.csv")

    # ---------- check NaN ----------
    with open(f"{after_dir}/nan_check.txt", "w") as f:
        if X.isnull().sum().sum() == 0:
            f.write("PASSED: No missing values\n")
        else:
            f.write("WARNING: Missing values detected\n")

    # ---------- class balance (BAR CHART) ----------
    balance = y.value_counts().sort_index()

    plt.figure(figsize=(6,4))
    plt.bar(balance.index.astype(str), balance.values)
    plt.title("Class Balance AFTER SMOTE")
    plt.xlabel("Failure Type")
    plt.ylabel("Count")
    plt.savefig(f"{after_dir}/class_balance.png")
    plt.close()

    # ---------- scaled feature boxplot ----------
    cols_to_scale = [
        'Air_temperature_K',
        'Process_temperature_K',
        'Rotational_speed_rpm',
        'Torque_Nm',
        'Tool_wear_min',
        'Power',
        'Temp_diff'
    ]

    plt.figure(figsize=(15,10))
    for i, col in enumerate(cols_to_scale,1):
        plt.subplot(2,4,i)
        sns.boxplot(y=X[col])
        plt.title(col)

    plt.tight_layout()
    plt.savefig(f"{after_dir}/scaled_boxplot.png")
    plt.close()

    # ---------- correlation heatmap ----------
    plt.figure(figsize=(10,8))
    corr = X.corr()
    sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", linewidths=0.5)
    plt.title("Correlation Matrix AFTER Transform")
    plt.savefig(f"{after_dir}/correlation_heatmap.png")
    plt.close()

    print("Final BEFORE/AFTER data quality report generated.")

# =========================================================
# TASK 5: TRAIN MODEL
# =========================================================
def run_training():

    print("Starting training script...")

    result = subprocess.run(
        ["python3", ML_SCRIPT],
        capture_output=True,
        text=True
    )

    print(result.stdout)

    if result.returncode != 0:
        print(result.stderr)
        raise Exception("Training script failed")


# =========================================================
# TASK 6: LOG TO MLFLOW (PIPELINE VERSION)
# =========================================================
def log_to_mlflow():

    mlflow.set_tracking_uri(MLFLOW_TRACKING_URI)

    client = MlflowClient()
    exp = client.get_experiment_by_name(EXPERIMENT_NAME)

    if exp is None:
        client.create_experiment(EXPERIMENT_NAME)
    elif exp.lifecycle_stage == "deleted":
        client.restore_experiment(exp.experiment_id)

    mlflow.set_experiment(EXPERIMENT_NAME)

    # ==========================
    # Load metrics
    # ==========================
    with open(METRIC_PATH) as f:
        metrics = json.load(f)

    # ==========================
    # Load model + scaler
    # ==========================
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)

    # ==========================
    # Create Pipeline
    # ==========================
    pipeline = Pipeline([
        ("scaler", scaler),
        ("model", model)
    ])

    # ==========================
    # Start MLflow Run
    # ==========================
    with mlflow.start_run(run_name="MLP_Trained_Run"):

        # Log metrics
        for section in metrics:
            for k, v in metrics[section].items():
                mlflow.log_metric(f"{section}_{k}", float(v))

        # Log Pipeline + Register
        mlflow.sklearn.log_model(
            sk_model=pipeline,
            artifact_path="model",
            registered_model_name="PredictiveMaintenanceMLP"
        )

        # Log additional artifacts
        mlflow.log_artifact(f"{OUTPUT_DIR}/result/confusion_matrix.csv")
        mlflow.log_artifact(f"{OUTPUT_DIR}/result/classification_report.json")

    print("Logged PIPELINE to MLflow successfully!")

# =========================================================
# DAG
# =========================================================

local_tz = pendulum.timezone("Asia/Bangkok")

with DAG(
    dag_id="ml_pipeline",
    start_date=datetime(2026, 1, 1, tzinfo=local_tz),
    schedule="0 1 * * *",   # ทำทุกวันเวลา 01:00
    catchup=False,
    tags=["ML", "ETL", "TRAIN", "MLFLOW"]
) as dag:

    t1 = PythonOperator(task_id="extract_and_load", python_callable=extract_and_load)
    t2 = PythonOperator(task_id="clean_to_presentation", python_callable=clean_to_presentation)
    t3 = PythonOperator(task_id="transform_to_prediction", python_callable=transform_to_prediction)
    t4 = PythonOperator(task_id="data_quality_report", python_callable=final_data_quality_report)
    t5 = PythonOperator(task_id="train_mlp_model", python_callable=run_training)
    t6 = PythonOperator(task_id="log_model_to_mlflow", python_callable=log_to_mlflow)

    t1 >> t2 >> t3 >> t4 >> t5 >> t6