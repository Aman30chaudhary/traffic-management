const AuditLog = require("../models/AuditLog");
const logger = require("./logger");

const writeAuditLog = async (req, payload) => {
  try {
    await AuditLog.create({
      action: payload.action,
      actor_id: req?.user?._id,
      actor_role: req?.user?.role,
      target_type: payload.target_type,
      target_id: payload.target_id,
      status: payload.status || "success",
      ip_address: req?.ip,
      user_agent: req?.headers?.["user-agent"],
      summary: payload.summary,
      metadata: payload.metadata || {},
    });
  } catch (error) {
    logger.error("Audit log write failed: %s", error.message);
  }
};

module.exports = {
  writeAuditLog,
};
