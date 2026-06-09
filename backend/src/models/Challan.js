const mongoose = require("mongoose");

const challanSchema = new mongoose.Schema(
  {
    // Auto-incremented human-readable ID like TMS-000001
    challanNumber: { type: String, unique: true },

    vehicle_number: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },

    violation_type: {
      type: String,
      required: true,
      enum: [
        "RED_LIGHT_JUMP",
        "OVERSPEEDING",
        "WRONG_SIDE",
        "NO_HELMET",
        "NO_SEATBELT",
        "BLACKLISTED_VEHICLE",
      ],
    },

    fine_amount: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },

    image_url: { type: String },   // Cloudinary / S3 URL of evidence frame

    // Camera & location metadata
    camera_id: { type: String, required: true },
    location: { type: String },

    status: {
      type: String,
      enum: ["pending", "paid", "disputed", "cancelled"],
      default: "pending",
      index: true,
    },

    // Officer who manually created or reviewed the challan
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Payment details
    paid_at: { type: Date },
    payment_reference: { type: String },

    // Notification flags
    sms_sent: { type: Boolean, default: false },
    email_sent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-generate challan number before first save
challanSchema.pre("save", async function (next) {
  if (this.isNew) {
    const count = await this.constructor.countDocuments();
    this.challanNumber = `TMS-${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

// Indexes for common query patterns
challanSchema.index({ createdAt: -1 });
challanSchema.index({ vehicle_number: 1, createdAt: -1 });

module.exports = mongoose.model("Challan", challanSchema);
