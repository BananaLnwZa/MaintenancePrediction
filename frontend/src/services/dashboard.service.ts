import api from "@/lib/axios";
import {
    Overview,
    FailureDistribution,
    StatisticsByType,
    Correlation,
    PriorityQueue,
    DegradationTrend,
    MaintenanceHistory,
    ModelPerformance,
} from "@/interfaces/dashboard.interfaces";

const BASE = "/dashboard";

// Overview
export const fetchOverview = async (): Promise<Overview> => {
    const res = await api.get(`${BASE}/overview`);
    return res.data;
};

// Maintenance History
export const fetchMaintenanceHistory =
    async (): Promise<MaintenanceHistory[]> => {
        const res = await api.get(`${BASE}/maintenance-history`);
        return res.data;
    };

// Failure Distribution
export const fetchFailureDistribution =
    async (): Promise<FailureDistribution> => {
        const res = await api.get(`${BASE}/failure-distribution`);
        return res.data;
    };

// Degradation
export const fetchDegradationTrend =
    async (): Promise<DegradationTrend[]> => {
        const res = await api.get(`${BASE}/degradation`);
        return res.data;
    };

// Statistics
export const fetchStatisticsByType =
    async (): Promise<StatisticsByType[]> => {
        const res = await api.get(`${BASE}/statistics`);
        return res.data;
    };

// Priority
export const fetchPriorityQueue =
    async (): Promise<PriorityQueue[]> => {
        const res = await api.get(`${BASE}/priority`);
        return res.data;
    };

// Correlation
export const fetchCorrelation =
    async (limit = 500): Promise<Correlation[]> => {
        const res = await api.get(`${BASE}/correlation?limit=${limit}`);
        return res.data;
    };

// Model Performance (from MLflow)
export const fetchModelPerformance =
    async (): Promise<ModelPerformance> => {
        const res = await api.get(`${BASE}/model-performance`);
        return res.data;
    };
