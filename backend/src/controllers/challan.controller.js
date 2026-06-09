const Challan = require("../models/Challan");
const Vehicle = require("../models/Vehicle");
const Event = require("../models/Event");
const { getIO } = require("../socket/socket.handler");
const { sendChallanEmail } = require("../utils/email");
const { sendChallanSMS } = require("../utils/sms");
const logger = require("../utils/logger");
const { writeAuditLog } = require("../utils/audit");

// POST /api/challans/internal  (called by AI service)
exports.createInternal = async (req, res, next) => {
  try {
    const {
      vehicle_number,
      violation_type,
      fine_amount,
      description,
      image_url,
      camera_id,
      location,
    } = req.body;

    const challan = await Challan.create({
      vehicle_number,
      violation_type,
      fine_amount,
      description,
      image_url,
      camera_id,
      location,
    });

    await Event.create({
      event_type: "VIOLATION",
      sub_type: violation_type,
      severity: "high",
      source: "ai-service",
      title: `${violation_type} detected`,
      description,
      vehicle_number,
      violation_type,
      camera_id,
      location,
      evidence: {
        snapshot_url: image_url,
      },
      related_challan: challan._id,
      recommended_action: "Generate challan and operator review",
    });

    // Update / create vehicle record and aggregate stats
    await Vehicle.findOneAndUpdate(
      { vehicle_number },
      {
        $inc: { total_fines: fine_amount, total_violations: 1 },
        $setOnInsert: { vehicle_number },
      },
      { upsert: true }
    );

    // Check if vehicle is blacklisted and flag challan
    const vehicle = await Vehicle.findOne({ vehicle_number });
    if (vehicle?.is_blacklisted) {
      challan.description = (challan.description || "") + " [BLACKLISTED VEHICLE]";
      await challan.save();
    }

    // Emit real-time alert to all dashboard clients
    getIO().emit("new_violation", {
      challan: challan.toObject(),
      vehicle_number,
      violation_type,
      fine_amount,
      location,
      image_url,
      timestamp: challan.createdAt,
    });

    // Fire-and-forget notifications
    _sendNotifications(challan, vehicle).catch(err =>
      logger.error("Notification error: %s", err.message)
    );

    logger.info("Challan created: %s for %s", challan.challanNumber, vehicle_number);
    res.status(201).json(challan);
  } catch (err) {
    next(err);
  }
};

// POST /api/challans  (manual creation by officer)
exports.createManual = async (req, res, next) => {
  try {
    const challan = await Challan.create({
      ...req.body,
      created_by: req.user._id,
    });

    await Event.create({
      event_type: "VIOLATION",
      sub_type: challan.violation_type,
      severity: "medium",
      source: "operator",
      title: `${challan.violation_type} manual challan`,
      description: challan.description,
      vehicle_number: challan.vehicle_number,
      violation_type: challan.violation_type,
      camera_id: challan.camera_id,
      location: challan.location,
      evidence: {
        snapshot_url: challan.image_url,
      },
      related_challan: challan._id,
      recommended_action: "Manual review completed",
    });

    await Vehicle.findOneAndUpdate(
      { vehicle_number: challan.vehicle_number },
      { $inc: { total_fines: challan.fine_amount, total_violations: 1 } },
      { upsert: true }
    );

    getIO().emit("new_violation", challan.toObject());
    await writeAuditLog(req, {
      action: "challan.create.manual",
      target_type: "Challan",
      target_id: challan._id.toString(),
      summary: `Manual challan created for ${challan.vehicle_number}`,
      metadata: { violation_type: challan.violation_type },
    });
    res.status(201).json(challan);
  } catch (err) {
    next(err);
  }
};

// GET /api/challans
exports.getAll = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      violation_type,
      vehicle_number,
      camera_id,
      from,
      to,
    } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (violation_type) filter.violation_type = violation_type;
    if (vehicle_number) filter.vehicle_number = new RegExp(vehicle_number, "i");
    if (camera_id) filter.camera_id = camera_id;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const [challans, total] = await Promise.all([
      Challan.find(filter)
        .sort({ createdAt: -1 })
        .skip((+page - 1) * +limit)
        .limit(+limit)
        .populate("created_by", "name email"),
      Challan.countDocuments(filter),
    ]);

    res.json({
      challans,
      total,
      page: +page,
      pages: Math.ceil(total / +limit),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/challans/:id
exports.getOne = async (req, res, next) => {
  try {
    const challan = await Challan.findById(req.params.id).populate(
      "created_by",
      "name email"
    );
    if (!challan) return res.status(404).json({ error: "Challan not found" });
    res.json(challan);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/challans/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, payment_reference } = req.body;
    const challan = await Challan.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(status === "paid" && { paid_at: new Date(), payment_reference }),
      },
      { new: true, runValidators: true }
    );
    if (!challan) return res.status(404).json({ error: "Challan not found" });
    await writeAuditLog(req, {
      action: "challan.status.update",
      target_type: "Challan",
      target_id: challan._id.toString(),
      summary: `Updated challan status to ${status}`,
      metadata: { status },
    });
    res.json(challan);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/challans/:id  (admin only)
exports.deleteChallan = async (req, res, next) => {
  try {
    const challan = await Challan.findByIdAndDelete(req.params.id);
    if (!challan) return res.status(404).json({ error: "Challan not found" });
    await writeAuditLog(req, {
      action: "challan.delete",
      target_type: "Challan",
      target_id: challan._id.toString(),
      summary: `Deleted challan for ${challan.vehicle_number}`,
    });
    res.json({ message: "Challan deleted" });
  } catch (err) {
    next(err);
  }
};

// GET /api/challans/vehicle/:number  — full history for a plate
exports.getByVehicle = async (req, res, next) => {
  try {
    const vehicle_number = req.params.number.toUpperCase();
    const [challans, vehicle] = await Promise.all([
      Challan.find({ vehicle_number }).sort({ createdAt: -1 }),
      Vehicle.findOne({ vehicle_number }),
    ]);
    res.json({ vehicle, challans });
  } catch (err) {
    next(err);
  }
};

// ── Internal helpers ─────────────────────────────────────────────────────────

async function _sendNotifications(challan, vehicle) {
  if (!vehicle) return;
  const opts = {
    challanNumber: challan.challanNumber,
    vehicle_number: challan.vehicle_number,
    violation_type: challan.violation_type,
    fine_amount: challan.fine_amount,
    location: challan.location,
    image_url: challan.image_url,
  };

  if (vehicle.owner_email && !challan.email_sent) {
    await sendChallanEmail(vehicle.owner_email, vehicle.owner_name, opts);
    await Challan.findByIdAndUpdate(challan._id, { email_sent: true });
  }

  if (vehicle.owner_phone && !challan.sms_sent) {
    await sendChallanSMS(vehicle.owner_phone, opts);
    await Challan.findByIdAndUpdate(challan._id, { sms_sent: true });
  }
}
