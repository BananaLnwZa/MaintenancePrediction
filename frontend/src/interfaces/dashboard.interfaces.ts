// 1️ Overview
export interface Overview {
    total: number;
    healthy: number;
    at_risk: number;
    critical: number;
}

// 2️ Failure Distribution
export interface FailureDistribution {
    tool_wear: number;
    heat: number;
    power: number;
    overstrain: number;
    random: number;
}

// 3️ Machine Statistics by Type
export interface StatisticsByType {
    Type: string;
    avg_rpm: number;
    avg_temp: number;
    avg_torque: number;
}

// 4️ Correlation (Temp vs Torque)
export interface Correlation {
    Air_temperature_K: number;
    Torque_Nm: number;
}

// 5️ Priority Queue
export interface PriorityQueue {
    Type: string;
    Product_ID: string;
    Tool_wear_min: number;
    Machine_failure: number;
    priority: string;
}

// 6️ Degradation Trend
export interface DegradationTrend {
    Type: string;
    avg_wear: number;
    avg_torque: number;
}

// 7️ Maintenance History
export interface MaintenanceHistory {
    wear_range: string;
    total: number;
    failures: number;
}

// 8️⃣ Model Performance (from MLflow)
export interface ModelMetrics {
    accuracy: number | null;
    precision: number | null;
    recall: number | null;
    f1: number | null;
}

export interface ModelPerformance {
    modelName: string;
    version: string;
    runId: string;
    metrics: ModelMetrics;
    params: Record<string, string>;
    tags: Record<string, string>;
}