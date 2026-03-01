const db = require("../config/db");
const axios = require("axios");

const INFERENCE_URL = process.env.INFERENCE_URL || "http://localhost:8000";



// 1️ OVERVIEW
exports.getOverview = async (req, res) => {
  const sql = `
    SELECT
      COUNT(*) as total,
      SUM(CASE 
            WHEN Machine_failure = 0 
                 AND Tool_wear_min < 150 
            THEN 1 ELSE 0 END) as healthy,
      SUM(CASE 
            WHEN Machine_failure = 0 
                 AND Tool_wear_min BETWEEN 150 AND 200
            THEN 1 ELSE 0 END) as at_risk,
      SUM(CASE 
            WHEN Machine_failure = 1 
                 OR Tool_wear_min > 200
            THEN 1 ELSE 0 END) as critical
    FROM cleaned_maintenance
  `;

  const [rows] = await db.query(sql);
  res.json(rows[0]);
};

// 2️ FAILURE DISTRIBUTION (PIE)
exports.getFailureDistribution = async (req, res) => {
  const sql = `
    SELECT 
      SUM(TWF) as tool_wear,
      SUM(HDF) as heat,
      SUM(PWF) as power,
      SUM(OSF) as overstrain,
      SUM(RNF) as random
    FROM cleaned_maintenance
  `;

  const [rows] = await db.query(sql);
  res.json(rows[0]);
};

// 3️ MACHINE STATISTICS BY TYPE
exports.getStatisticsByType = async (req, res) => {
  const sql = `
    SELECT
      Type,
      AVG(Rotational_speed_rpm) as avg_rpm,
      AVG(Air_temperature_K) as avg_temp,
      AVG(Torque_Nm) as avg_torque
    FROM cleaned_maintenance
    GROUP BY Type
  `;

  const [rows] = await db.query(sql);
  res.json(rows);
};

// 4️ CORRELATION (Temp vs Torque)
exports.getCorrelation = async (req, res) => {
  const limit = parseInt(req.query.limit) || 500;

  const sql = `
    SELECT 
      Air_temperature_K,
      Torque_Nm
    FROM cleaned_maintenance
    LIMIT ?
  `;

  const [rows] = await db.query(sql, [limit]);
  res.json(rows);
};

// 5️ PRIORITY QUEUE
exports.getPriorityQueue = async (req, res) => {
  const sql = `
    SELECT 
      Type,
      Product_ID,
      Tool_wear_min,
      Machine_failure,
      CASE
        WHEN Machine_failure = 1 THEN 'CRITICAL'
        WHEN Tool_wear_min > 200 THEN 'HIGH'
        WHEN Tool_wear_min BETWEEN 150 AND 200 THEN 'MEDIUM'
        ELSE 'LOW'
      END as priority
    FROM cleaned_maintenance
    ORDER BY 
      Machine_failure DESC,
      Tool_wear_min DESC
    LIMIT 10
  `;

  const [rows] = await db.query(sql);
  res.json(rows);
};

// 6️ DEGRADATION TREND
exports.getDegradationTrend = async (req, res) => {
  const sql = `
    SELECT
      Type,
      AVG(Tool_wear_min) as avg_wear,
      AVG(Torque_Nm) as avg_torque
    FROM cleaned_maintenance
    GROUP BY Type
  `;

  const [rows] = await db.query(sql);
  res.json(rows);
};

// 7️ MAINTENANCE HISTORY
exports.getMaintenanceHistory = async (req, res) => {
  const sql = `
    SELECT
      CASE
        WHEN Tool_wear_min <= 50 THEN '0-50'
        WHEN Tool_wear_min <= 100 THEN '51-100'
        WHEN Tool_wear_min <= 150 THEN '101-150'
        WHEN Tool_wear_min <= 200 THEN '151-200'
        ELSE '200+'
      END as wear_range,
      COUNT(*) as total,
      SUM(Machine_failure) as failures
    FROM cleaned_maintenance
    GROUP BY wear_range
    ORDER BY wear_range
  `;

  const [rows] = await db.query(sql);
  res.json(rows);
};

// 8️ MODEL PERFORMANCE (from MLflow via inference server)
exports.getModelPerformance = async (req, res, next) => {
  try {
    const response = await axios.get(`${INFERENCE_URL}/model-metrics`);
    res.json(response.data);
  } catch (err) {
    // ถ้า inference server ไม่ตอบ ส่ง 503 พร้อม message
    const status = err?.response?.status ?? 503;
    const detail = err?.response?.data?.detail ?? "Inference server unavailable";
    res.status(status).json({ message: detail });
  }
};

// 9️ MODEL REPORT (from MLflow via inference server)
exports.getModelReport = async (req, res, next) => {
  try {
    const response = await axios.get(`${INFERENCE_URL}/model-report`);
    res.json(response.data);
  } catch (err) {
    const status = err?.response?.status ?? 503;
    const detail = err?.response?.data?.detail ?? "Inference server unavailable";
    res.status(status).json({ message: detail });
  }
};
