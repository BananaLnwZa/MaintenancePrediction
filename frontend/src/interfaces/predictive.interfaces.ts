// ==========================================
// Raw sensor values from the database
// ==========================================
export interface MachineRawValues {
    type?: string;       // L / M / H
    airTemp: number;     // Air_temperature_K
    processTemp: number; // Process_temperature_K
    rpm: number;         // Rotational_speed_rpm
    torque: number;      // Torque_Nm
    toolWear: number;    // Tool_wear_min
}

// ==========================================
// Threshold limits for each parameter
// ==========================================
export interface MachineThresholds {
    airTemp: number;
    processTemp: number;
    rpm: number;
    torque: number;
    toolWear: number;
}

// ==========================================
// Each parameter expressed as % of threshold
// ==========================================
export interface MachinePercentages {
    airTemp: number;
    processTemp: number;
    rpm: number;
    torque: number;
    toolWear: number;
}

// ==========================================
// Failure probabilities returned by the model
// ==========================================
export interface FailureProbabilities {
    "No Failure": number;
    TWF: number; // Tool Wear Failure
    HDF: number; // Heat Dissipation Failure
    PWF: number; // Power Failure
    OSF: number; // Overstrain Failure
    RNF: number; // Random Failure
}

// ==========================================
// Risk level string union
// ==========================================
export type RiskLevel = "Low" | "Medium" | "High"

// ==========================================
// ML prediction result from inference server
// ==========================================
export interface PredictionResult {
    machineId: string;
    riskScore: number;                // 0-100
    riskLevel: "Low" | "Medium" | "High";
    trend: number[];                  // risk score per week
    failureProbabilities: FailureProbabilities;
    predictedFailureType: number;     // class id (0-5)
    recommendation: string;
}

// ==========================================
// Alert status
// ==========================================
export interface AlertStatus {
    status: "ALERT" | "NORMAL";
    triggeredParameters: string[];    // keys that exceeded 80%
}

// ==========================================
// GET /machines
// ==========================================
export interface MachineListItem {
    machineId: string;
}

// ==========================================
// POST /predict  –  request body
// ==========================================
export interface PredictRequest {
    machineId: string;
    daysAhead: number;
}

// ==========================================
// POST /predict  –  response
// ==========================================
export interface PredictResponse {
    rawValues: MachineRawValues;
    thresholds: MachineThresholds;
    percentages: MachinePercentages;
    prediction: PredictionResult;
    alert: AlertStatus;
}

// ==========================================
// GET /current/:machineId  –  response
// ==========================================
export interface CurrentMachineResponse {
    rawValues: MachineRawValues;
    thresholds: MachineThresholds;
    percentages: MachinePercentages;
}
