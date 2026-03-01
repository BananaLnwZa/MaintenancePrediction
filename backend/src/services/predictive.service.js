const axios = require("axios");
const db = require("../config/db");

const thresholds = {
  airTemp: 300,
  processTemp: 308,
  rpm: 1600,
  torque: 55,
  toolWear: 250
};

function calculatePercentages(values) {
  const result = {};

  for (const key in thresholds) {
    if (values[key] !== undefined) {
      result[key] = Math.round(
        (values[key] / thresholds[key]) * 100
      );
    }
  }

  return result;
}

// ดึงรายการ Product_ID
exports.getMachineList = async () => {
  const [rows] = await db.query(`
    SELECT DISTINCT Product_ID AS machineId
    FROM cleaned_maintenance
    ORDER BY Product_ID
  `);

  return rows;
};

exports.processPrediction = async ({ machineId, daysAhead }) => {

  const [rows] = await db.query(`
    SELECT Type as type,
           Air_temperature_K as airTemp,
           Process_temperature_K as processTemp,
           Rotational_speed_rpm as rpm,
           Torque_Nm as torque,
           Tool_wear_min as toolWear
    FROM cleaned_maintenance
    WHERE Product_ID = ?
    LIMIT 1
  `, [machineId]);

  const data = rows[0];
  if (!data) throw new Error("Machine not found");

  const percentages = calculatePercentages(data);

  const response = await axios.post(
    "http://localhost:8000/predict",
    {
      machineId,
      daysAhead,
      ...data
    }
  );

  const prediction = response.data;

  const triggered = Object.keys(percentages)
    .filter(key => percentages[key] >= 80);

  return {
    rawValues: data,
    thresholds,
    percentages,
    prediction,
    alert: {
      status: triggered.length ? "ALERT" : "NORMAL",
      triggeredParameters: triggered
    }
  };
};

// =============================
// GET CURRENT MACHINE DATA
// =============================
exports.getCurrentFromDB = async (machineId) => {

  const [rows] = await db.query(`
    SELECT Air_temperature_K as airTemp,
           Process_temperature_K as processTemp,
           Rotational_speed_rpm as rpm,
           Torque_Nm as torque,
           Tool_wear_min as toolWear
    FROM cleaned_maintenance
    WHERE Product_ID = ?
    LIMIT 1
  `, [machineId]);

  const data = rows[0];

  if (!data) {
    throw new Error("Machine not found");
  }

  // cap toolWear
  if (data.toolWear > 300) {
    data.toolWear = 300;
  }

  const percentages = calculatePercentages(data);

  return {
    rawValues: data,
    thresholds,
    percentages
  };
};