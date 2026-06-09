const router = require("express").Router();
const { body } = require("express-validator");
const ctrl = require("../controllers/event.controller");
const { authenticate, authorize, validateAISecret } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

router.post("/internal", validateAISecret, ctrl.createInternal);

router.use(authenticate);

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getOne);
router.post(
  "/",
  authorize("super_admin", "traffic_commissioner", "city_admin", "traffic_operator", "admin", "officer"),
  [
    body("event_type").isIn([
      "VIOLATION",
      "ACCIDENT",
      "EMERGENCY_VEHICLE",
      "CONGESTION",
      "ROAD_BLOCKAGE",
      "ILLEGAL_PARKING",
      "ROAD_HAZARD",
      "SYSTEM_ALERT",
    ]),
    body("title").trim().notEmpty(),
    body("severity").optional().isIn(["low", "medium", "high", "critical"]),
  ],
  validate,
  ctrl.createManual
);
router.patch(
  "/:id/status",
  authorize("super_admin", "traffic_commissioner", "city_admin", "traffic_operator", "admin", "officer"),
  [body("status").isIn(["open", "acknowledged", "resolved", "dismissed"])],
  validate,
  ctrl.updateStatus
);

module.exports = router;
