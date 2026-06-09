const Camera = require("../models/Camera");
const { writeAuditLog } = require("../utils/audit");

// GET /api/cameras
exports.getAll = async (req, res, next) => {
  try {
    const cameras = await Camera.find().sort({ createdAt: -1 });
    res.json(cameras);
  } catch (err) {
    next(err);
  }
};

// POST /api/cameras
exports.create = async (req, res, next) => {
  try {
    const camera = await Camera.create({ ...req.body, installed_by: req.user._id });
    await writeAuditLog(req, {
      action: "camera.create",
      target_type: "Camera",
      target_id: camera._id.toString(),
      summary: `Registered camera ${camera.camera_id}`,
    });
    res.status(201).json(camera);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "Camera ID already exists" });
    next(err);
  }
};

// PATCH /api/cameras/:id
exports.update = async (req, res, next) => {
  try {
    const camera = await Camera.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!camera) return res.status(404).json({ error: "Camera not found" });
    await writeAuditLog(req, {
      action: "camera.update",
      target_type: "Camera",
      target_id: camera._id.toString(),
      summary: `Updated camera ${camera.camera_id}`,
    });
    res.json(camera);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cameras/:id
exports.deleteCamera = async (req, res, next) => {
  try {
    const camera = await Camera.findByIdAndDelete(req.params.id);
    if (!camera) return res.status(404).json({ error: "Camera not found" });
    await writeAuditLog(req, {
      action: "camera.delete",
      target_type: "Camera",
      target_id: camera._id.toString(),
      summary: `Removed camera ${camera.camera_id}`,
    });
    res.json({ message: "Camera removed" });
  } catch (err) {
    next(err);
  }
};

// POST /api/cameras/:id/heartbeat  (called by AI service)
exports.heartbeat = async (req, res, next) => {
  try {
    await Camera.findOneAndUpdate(
      { camera_id: req.params.id },
      { last_heartbeat: new Date(), is_active: true }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
