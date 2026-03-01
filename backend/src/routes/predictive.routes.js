const express = require("express");
const router = express.Router();
const predictiveController = require("../controllers/predictive.controllers");

router.get("/machines", predictiveController.getMachineList);
router.post("/predict", predictiveController.predictMachine);
router.get("/current/:machineId", predictiveController.getCurrentMachine);

module.exports = router;
