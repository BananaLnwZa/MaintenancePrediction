import api from "../lib/axios";
import type {
    MachineListItem,
    PredictRequest,
    PredictResponse,
    CurrentMachineResponse,
} from "../interfaces/predictive.interfaces";

// ==========================================
// GET /predictive/machines
// ดึงรายการ Product_ID ทั้งหมดสำหรับ dropdown
// ==========================================
export const getMachineList = async (): Promise<MachineListItem[]> => {
    const response = await api.get<MachineListItem[]>("/predictive/machines");
    return response.data;
};

// ==========================================
// POST /predictive/predict
// ส่ง machineId + daysAhead เพื่อรับผล prediction
// ==========================================
export const predictMachine = async (
    payload: PredictRequest
): Promise<PredictResponse> => {
    const response = await api.post<PredictResponse>(
        "/predictive/predict",
        payload
    );
    return response.data;
};

// ==========================================
// GET /predictive/current/:machineId
// ดึงข้อมูล sensor ปัจจุบันของเครื่องจักร
// ==========================================
export const getCurrentMachine = async (
    machineId: string
): Promise<CurrentMachineResponse> => {
    const response = await api.get<CurrentMachineResponse>(
        `/predictive/current/${machineId}`
    );
    return response.data;
};
