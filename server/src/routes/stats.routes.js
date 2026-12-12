const express = require("express");
const stats = require("../controllers/stats.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateStatsRange } = require("../validators/stats");

const router = express.Router();

router.use(requireAuth, requireRole("admin"), validateStatsRange);

router.get("/overview", stats.overview);
router.get("/documents-by-type", stats.documentsByType);
router.get("/risk-distribution", stats.riskDistribution);
router.get("/ai-accuracy", stats.aiAccuracy);
router.get("/processing-time", stats.processingTime);

module.exports = router;
