const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, index: true },
    actor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    actor_role: { type: String, trim: true },
    target_type: { type: String, trim: true, index: true },
    target_id: { type: String, trim: true, index: true },
    status: {
      type: String,
      enum: ["success", "failure"],
      default: "success",
      index: true,
    },
    ip_address: { type: String, trim: true },
    user_agent: { type: String, trim: true },
    summary: { type: String, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1, action: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
