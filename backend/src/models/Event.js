const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    event_type: {
      type: String,
      required: true,
      enum: [
        "VIOLATION",
        "ACCIDENT",
        "EMERGENCY_VEHICLE",
        "CONGESTION",
        "ROAD_BLOCKAGE",
        "ILLEGAL_PARKING",
        "ROAD_HAZARD",
        "SYSTEM_ALERT",
      ],
      index: true,
    },
    sub_type: { type: String, trim: true, index: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      index: true,
    },
    status: {
      type: String,
      enum: ["open", "acknowledged", "resolved", "dismissed"],
      default: "open",
      index: true,
    },
    source: {
      type: String,
      enum: ["ai-service", "dashboard", "operator", "system"],
      default: "system",
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    vehicle_number: { type: String, uppercase: true, trim: true, index: true },
    violation_type: { type: String, trim: true, index: true },
    camera_id: { type: String, trim: true, index: true },
    lane_id: { type: String, trim: true },
    signal_state: { type: String, trim: true },
    city: { type: String, trim: true, index: true },
    location: { type: String, trim: true },
    gps: {
      lat: { type: Number },
      lng: { type: Number },
    },
    evidence: {
      snapshot_url: { type: String, trim: true },
      video_clip_url: { type: String, trim: true },
      plate_image_url: { type: String, trim: true },
    },
    related_challan: { type: mongoose.Schema.Types.ObjectId, ref: "Challan" },
    recommended_action: { type: String, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    occurred_at: { type: Date, default: Date.now, index: true },
    acknowledged_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolved_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolved_at: { type: Date },
  },
  { timestamps: true }
);

eventSchema.index({ occurred_at: -1, severity: 1 });
eventSchema.index({ camera_id: 1, event_type: 1, occurred_at: -1 });

module.exports = mongoose.model("Event", eventSchema);
