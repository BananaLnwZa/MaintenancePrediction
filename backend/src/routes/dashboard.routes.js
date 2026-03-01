const express = require("express");
const router = express.Router();
const controller = require("../controllers/dashboard.controller");
const cache = require("../middlewares/cache.middleware");

// Cache
router.get("/overview", cache("overview"), controller.getOverview);
router.get("/maintenance-history", cache("history"), controller.getMaintenanceHistory);
router.get("/failure-distribution", cache("failureDist"), controller.getFailureDistribution);
router.get("/degradation", cache("degradation"), controller.getDegradationTrend);
router.get("/statistics", cache("stats"), controller.getStatisticsByType);

// ไม่ cache
router.get("/priority", controller.getPriorityQueue);
router.get("/correlation", controller.getCorrelation);
router.get("/model-performance", controller.getModelPerformance);
router.get("/model-report", controller.getModelReport);

module.exports = router;