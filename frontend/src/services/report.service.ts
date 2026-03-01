import api from "@/lib/axios"
import type {
    FailureHistoryItem,
    ConfusionMatrix,
    ModelReport,
} from "@/interfaces/report.interfaces"

const BASE = "/report"

// ==========================================
// GET /report/failure-history
// ==========================================
export const fetchFailureHistory = async (): Promise<FailureHistoryItem[]> => {
    const res = await api.get(`${BASE}/failure-history`)
    return res.data
}

// ==========================================
// GET /report/confusion-matrix
// ==========================================
export const fetchConfusionMatrix = async (): Promise<ConfusionMatrix> => {
    const res = await api.get(`${BASE}/confusion-matrix`)
    return res.data
}

// ==========================================
// GET model report (metrics + feature importance) from inference server
// proxied through dashboard controller if needed, but here we call
// Node backend which calls FastAPI /model-report
// ==========================================
export const fetchModelReport = async (): Promise<ModelReport> => {
    const res = await api.get("/dashboard/model-report")
    return res.data
}
