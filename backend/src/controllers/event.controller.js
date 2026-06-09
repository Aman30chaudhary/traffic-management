const Event = require("../models/Event");
const { getIO } = require("../socket/socket.handler");
const { writeAuditLog } = require("../utils/audit");

const buildFilter = (query) => {
  const filter = {};

  if (query.event_type) filter.event_type = query.event_type;
  if (query.sub_type) filter.sub_type = query.sub_type;
  if (query.status) filter.status = query.status;
  if (query.severity) filter.severity = query.severity;
  if (query.camera_id) filter.camera_id = query.camera_id;
  if (query.city) filter.city = query.city;
  if (query.vehicle_number) filter.vehicle_number = query.vehicle_number.toUpperCase();
  if (query.from || query.to) {
    filter.occurred_at = {};
    if (query.from) filter.occurred_at.$gte = new Date(query.from);
    if (query.to) filter.occurred_at.$lte = new Date(query.to);
  }

  return filter;
};

exports.createInternal = async (req, res, next) => {
  try {
    const event = await Event.create({
      source: "ai-service",
      ...req.body,
    });

    getIO().emit("command_center_event", event.toObject());
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

exports.createManual = async (req, res, next) => {
  try {
    const event = await Event.create({
      source: "operator",
      ...req.body,
    });

    await writeAuditLog(req, {
      action: "event.create",
      target_type: "Event",
      target_id: event._id.toString(),
      summary: `Created ${event.event_type} event`,
      metadata: { event_type: event.event_type, severity: event.severity },
    });

    getIO().emit("command_center_event", event.toObject());
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const filter = buildFilter(req.query);

    const [events, total] = await Promise.all([
      Event.find(filter)
        .sort({ occurred_at: -1 })
        .skip((+page - 1) * +limit)
        .limit(+limit)
        .populate("related_challan", "challanNumber status fine_amount")
        .populate("acknowledged_by resolved_by", "name email role"),
      Event.countDocuments(filter),
    ]);

    res.json({
      events,
      total,
      page: +page,
      pages: Math.ceil(total / +limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("related_challan", "challanNumber status fine_amount")
      .populate("acknowledged_by resolved_by", "name email role");

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updates = { status };

    if (status === "acknowledged") {
      updates.acknowledged_by = req.user._id;
    }

    if (status === "resolved") {
      updates.resolved_by = req.user._id;
      updates.resolved_at = new Date();
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    await writeAuditLog(req, {
      action: "event.status.update",
      target_type: "Event",
      target_id: event._id.toString(),
      summary: `Updated event status to ${status}`,
      metadata: { status },
    });

    res.json(event);
  } catch (err) {
    next(err);
  }
};
