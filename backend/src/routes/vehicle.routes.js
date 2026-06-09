const router = require("express").Router();
const ctrl = require("../controllers/vehicle.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

router.use(authenticate);

router.get("/", ctrl.getAll);
router.get("/:number", ctrl.getOne);
router.post("/", authorize("super_admin", "traffic_commissioner", "city_admin", "traffic_operator", "admin", "officer"), ctrl.create);
router.patch("/:number", authorize("super_admin", "traffic_commissioner", "city_admin", "traffic_operator", "admin", "officer"), ctrl.update);
router.post("/:number/blacklist", authorize("super_admin", "traffic_commissioner", "city_admin", "admin"), ctrl.blacklist);
router.delete("/:number/blacklist", authorize("super_admin", "traffic_commissioner", "city_admin", "admin"), ctrl.removeBlacklist);

module.exports = router;
