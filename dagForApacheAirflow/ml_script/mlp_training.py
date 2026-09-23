import os
import json
import joblib
import pandas as pd
import numpy as np
from sqlalchemy import create_engine
from imblearn.over_sampling import SMOTE

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import (
    accuracy_score, f1_score, precision_score, recall_score,
    confusion_matrix, classification_report, log_loss
)

# ================= CONFIG =================
DB_URI = "mysql+pymysql://root:1234@172.20.176.1:3306/prediction"
TABLE_NAME = "model_dataset"

OUTPUT_DIR = "/home/banana/airflow_project/mlp_model"
MODEL_DIR = f"{OUTPUT_DIR}/model"
RESULT_DIR = f"{OUTPUT_DIR}/result"

os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)

RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)
# ==========================================


def load_data():
    print("Connecting to database...")
    engine = create_engine(DB_URI)

    df = pd.read_sql(f"SELECT * FROM {TABLE_NAME}", engine)

    print("Dataset shape:", df.shape)

    # target column
    y = df["Failure_Type"]
    X = df.drop(columns=["Failure_Type"])

    return X, y


def split_data(X, y):
    # 80% train, 20% temp
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=RANDOM_STATE
    )

    # split temp → 10% val / 10% test
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.5, stratify=y_temp, random_state=RANDOM_STATE
    )

    print("Train:", X_train.shape)
    print("Val:", X_val.shape)
    print("Test:", X_test.shape)

    return X_train, X_val, X_test, y_train, y_val, y_test


def scale_data(X_train, X_val, X_test):
    scaler = StandardScaler()

    X_train = scaler.fit_transform(X_train)
    X_val = scaler.transform(X_val)
    X_test = scaler.transform(X_test)

    joblib.dump(scaler, f"{MODEL_DIR}/scaler.pkl")

    return X_train, X_val, X_test


def resample_train_data(X_train, y_train):
    # Validation and test data must retain their original class distributions.
    smote = SMOTE(k_neighbors=3, random_state=RANDOM_STATE)
    X_train, y_train = smote.fit_resample(X_train, y_train)

    print("Train after SMOTE:", X_train.shape)
    return X_train, y_train


def train_model(X_train, y_train, X_val, y_val):

    model = MLPClassifier(
        hidden_layer_sizes=(100, 50, 25),
        learning_rate_init=0.001,
        max_iter=200,
        random_state=RANDOM_STATE
    )

    print("Training MLP...")
    model.fit(X_train, y_train)

    # validation metrics
    val_pred = model.predict(X_val)
    val_proba = model.predict_proba(X_val)

    val_metrics = {
        "accuracy": round(accuracy_score(y_val, val_pred), 3),
        "f1": round(f1_score(y_val, val_pred, average="weighted"), 3),
        "precision": round(precision_score(y_val, val_pred, average="weighted"), 3),
        "recall": round(recall_score(y_val, val_pred, average="weighted"), 3),
        "log_loss": round(log_loss(y_val, val_proba), 3)
    }

    return model, val_metrics


def evaluate(model, X_test, y_test):

    pred = model.predict(X_test)
    proba = model.predict_proba(X_test)

    metrics = {
        "accuracy": round(accuracy_score(y_test, pred), 3),
        "f1": round(f1_score(y_test, pred, average="weighted"), 3),
        "precision": round(precision_score(y_test, pred, average="weighted"), 3),
        "recall": round(recall_score(y_test, pred, average="weighted"), 3),
        "log_loss": round(log_loss(y_test, proba), 3)
    }

    # save classification report
    report = classification_report(y_test, pred, output_dict=True)
    with open(f"{RESULT_DIR}/classification_report.json", "w") as f:
        json.dump(report, f, indent=4)

    # save confusion matrix
    cm = confusion_matrix(y_test, pred)
    pd.DataFrame(cm).to_csv(f"{RESULT_DIR}/confusion_matrix.csv", index=False)

    return metrics


def save_model(model, val_metrics, test_metrics):

    joblib.dump(model, f"{MODEL_DIR}/mlp_model.pkl")

    all_metrics = {
        "validation": val_metrics,
        "test": test_metrics
    }

    with open(f"{RESULT_DIR}/metrics.json", "w") as f:
        json.dump(all_metrics, f, indent=4)

    print("Model & results saved to:", OUTPUT_DIR)


def main():
    X, y = load_data()
    X_train, X_val, X_test, y_train, y_val, y_test = split_data(X, y)
    X_train, X_val, X_test = scale_data(X_train, X_val, X_test)
    X_train, y_train = resample_train_data(X_train, y_train)

    model, val_metrics = train_model(X_train, y_train, X_val, y_val)
    test_metrics = evaluate(model, X_test, y_test)

    save_model(model, val_metrics, test_metrics)


if __name__ == "__main__":
    main()
