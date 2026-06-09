const router = require("express").Router();
const ctrl = require("../controllers/dashboard.controller");
const { authenticate } = require("../middleware/auth.middleware");

router.use(authenticate);
router.get("/summary", ctrl.getSummary);
router.get("/violations-by-type", ctrl.violationsByType);
router.get("/violations-over-time", ctrl.violationsOverTime);
router.get("/top-offenders", ctrl.topOffenders);
router.get("/camera-stats", ctrl.cameraStats);
router.get("/hourly-heatmap", ctrl.hourlyHeatmap);
router.get("/command-center", ctrl.commandCenterSummary);

module.exports = router;
