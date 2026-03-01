// ==========================================
// GET /report/failure-history
// ==========================================
export interface FailureHistoryItem {
    machineType: string // "H" | "L" | "M"
    TWF: number
    HDF: number
    PWF: number
    OSF: number
    RNF: number
    total: number
}

// ==========================================
// GET /report/confusion-matrix
// ==========================================
export interface ConfusionMatrix {
    tp: number
    tn: number
    fp: number
    fn: number
    total: number
    accuracy: number
    precision: number
    recall: number
    f1: number
}

// ==========================================
// GET /model-report (via inference server)
// ==========================================
export interface FeatureImportanceItem {
    feature: string
    importance: number // 0-100 %
}

export interface ReportModelMetrics {
    accuracy: number | null
    precision: number | null
    recall: number | null
    f1: number | null
}

export interface ModelReport {
    modelName: string
    version: string
    runId: string
    metrics: ReportModelMetrics
    params: Record<string, string>
    tags: Record<string, string>
    featureImportance: FeatureImportanceItem[]
}
