const mongoose = require("mongoose");

const cameraSchema = new mongoose.Schema(
  {
    camera_id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    rtsp_url: { type: String },
    stream_url: { type: String },   // AI service MJPEG endpoint
    latitude: { type: Number },
    longitude: { type: Number },
    is_active: { type: Boolean, default: true, index: true },
    last_heartbeat: { type: Date },
    installed_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Camera", cameraSchema);
