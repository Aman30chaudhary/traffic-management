const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    vehicle_number: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    owner_name: { type: String, trim: true },
    owner_phone: { type: String, trim: true },
    owner_email: { type: String, lowercase: true, trim: true },
    vehicle_type: {
      type: String,
      enum: ["car", "motorcycle", "bus", "truck", "other"],
    },
    make: { type: String, trim: true },
    model: { type: String, trim: true },
    color: { type: String, trim: true },
    registration_state: { type: String, trim: true },
    is_blacklisted: { type: Boolean, default: false, index: true },
    blacklist_reason: { type: String },
    total_fines: { type: Number, default: 0 },
    total_violations: { type: Number, default: 0 },
  },
  { timestamps: true }
);

vehicleSchema.index({ vehicle_number: "text", owner_name: "text" });

module.exports = mongoose.model("Vehicle", vehicleSchema);
