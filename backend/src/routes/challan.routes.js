const router = require("express").Router();
const ctrl = require("../controllers/challan.controller");
const { authenticate, authorize, validateAISecret } = require("../middleware/auth.middleware");

// Internal route — called by the AI service, not by the dashboard
router.post("/internal", validateAISecret, ctrl.createInternal);

// Dashboard routes — require JWT
router.use(authenticate);

router.get("/", ctrl.getAll);
router.get("/vehicle/:number", ctrl.getByVehicle);
router.get("/:id", ctrl.getOne);
router.post("/", authorize("admin", "officer"), ctrl.createManual);
router.patch("/:id/status", authorize("admin", "officer"), ctrl.updateStatus);
router.delete("/:id", authorize("admin"), ctrl.deleteChallan);

module.exports = router;
