const express = require("express");
const router = express.Router();
const controller = require("../controllers/report.controller");

router.get("/failure-history", controller.getFailureHistory);
router.get("/confusion-matrix", controller.getConfusionMatrix);

module.exports = router;
