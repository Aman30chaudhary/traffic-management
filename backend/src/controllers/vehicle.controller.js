const Vehicle = require("../models/Vehicle");
const Challan = require("../models/Challan");
const { writeAuditLog } = require("../utils/audit");

// GET /api/vehicles
exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, is_blacklisted } = req.query;
    const filter = {};
    if (search) filter.$text = { $search: search };
    if (is_blacklisted !== undefined) filter.is_blacklisted = is_blacklisted === "true";

    const [vehicles, total] = await Promise.all([
      Vehicle.find(filter)
        .sort({ total_violations: -1 })
        .skip((+page - 1) * +limit)
        .limit(+limit),
      Vehicle.countDocuments(filter),
    ]);

    res.json({ vehicles, total, page: +page, pages: Math.ceil(total / +limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/vehicles/:number
exports.getOne = async (req, res, next) => {
  try {
    const vehicle_number = req.params.number.toUpperCase();
    const [vehicle, challans] = await Promise.all([
      Vehicle.findOne({ vehicle_number }),
      Challan.find({ vehicle_number }).sort({ createdAt: -1 }).limit(50),
    ]);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    res.json({ vehicle, challans });
  } catch (err) {
    next(err);
  }
};

// POST /api/vehicles
exports.create = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    await writeAuditLog(req, {
      action: "vehicle.create",
      target_type: "Vehicle",
      target_id: vehicle._id.toString(),
      summary: `Created vehicle profile ${vehicle.vehicle_number}`,
    });
    res.status(201).json(vehicle);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Vehicle number already registered" });
    }
    next(err);
  }
};

// PATCH /api/vehicles/:number
exports.update = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicle_number: req.params.number.toUpperCase() },
      req.body,
      { new: true, runValidators: true }
    );
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    await writeAuditLog(req, {
      action: "vehicle.update",
      target_type: "Vehicle",
      target_id: vehicle._id.toString(),
      summary: `Updated vehicle ${vehicle.vehicle_number}`,
    });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
};

// POST /api/vehicles/:number/blacklist
exports.blacklist = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicle_number: req.params.number.toUpperCase() },
      { is_blacklisted: true, blacklist_reason: reason },
      { new: true, upsert: true }
    );
    await writeAuditLog(req, {
      action: "vehicle.blacklist",
      target_type: "Vehicle",
      target_id: vehicle._id.toString(),
      summary: `Blacklisted vehicle ${vehicle.vehicle_number}`,
      metadata: { reason },
    });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/vehicles/:number/blacklist
exports.removeBlacklist = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOneAndUpdate(
      { vehicle_number: req.params.number.toUpperCase() },
      { is_blacklisted: false, blacklist_reason: "" },
      { new: true }
    );
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    await writeAuditLog(req, {
      action: "vehicle.blacklist.remove",
      target_type: "Vehicle",
      target_id: vehicle._id.toString(),
      summary: `Removed vehicle ${vehicle.vehicle_number} from blacklist`,
    });
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
};
