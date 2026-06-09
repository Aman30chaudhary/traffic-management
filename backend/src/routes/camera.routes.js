const router = require("express").Router();
const ctrl = require("../controllers/camera.controller");
const { authenticate, authorize, validateAISecret } = require("../middleware/auth.middleware");

// Heartbeat from AI service
router.post("/:id/heartbeat", validateAISecret, ctrl.heartbeat);

router.use(authenticate);
router.get("/", ctrl.getAll);
router.post("/", authorize("super_admin", "traffic_commissioner", "city_admin", "admin"), ctrl.create);
router.patch("/:id", authorize("super_admin", "traffic_commissioner", "city_admin", "admin"), ctrl.update);
router.delete("/:id", authorize("super_admin", "traffic_commissioner", "city_admin", "admin"), ctrl.deleteCamera);

module.exports = router;
