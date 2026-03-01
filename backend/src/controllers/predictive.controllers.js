const predictiveService = require("../services/predictive.service");

// =============================
// GET /machines
// สำหรับ dropdown Product_ID
// =============================
exports.getMachineList = async (req, res, next) => {
  try {
    const machines = await predictiveService.getMachineList();
    res.json(machines);
  } catch (err) {
    next(err);
  }
};

// =============================
// POST /predict
// =============================
exports.predictMachine = async (req, res, next) => {
  try {
    const { machineId, daysAhead } = req.body;

    if (!machineId || !daysAhead) {
      return res.status(400).json({
        message: "machineId and daysAhead are required"
      });
    }

    const result = await predictiveService.processPrediction({
      machineId,
      daysAhead
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};


// =============================
// GET /current/:machineId
// =============================
exports.getCurrentMachine = async (req, res, next) => {
  try {
    const { machineId } = req.params;

    if (!machineId) {
      return res.status(400).json({
        message: "machineId is required"
      });
    }

    const result = await predictiveService.getCurrentFromDB(machineId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};