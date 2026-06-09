const jwt = require("jsonwebtoken");
const User = require("../models/User");

const roleAliases = {
  admin: "city_admin",
  officer: "traffic_operator",
};

const roleRank = {
  viewer: 1,
  traffic_operator: 2,
  officer: 2,
  city_admin: 3,
  admin: 3,
  traffic_commissioner: 4,
  super_admin: 5,
};

/**
 * Verifies the Bearer JWT in Authorization header.
 * Attaches req.user on success.
 */
const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) {
      return res.status(401).json({ error: "User not found or inactive" });
    }
    req.user = user;
    next();
  } catch (err) {
    const msg = err.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return res.status(401).json({ error: msg });
  }
};

/**
 * Restrict access to specific roles.
 * Usage: authorize("admin") or authorize("admin", "officer")
 */
const authorize = (...roles) => (req, res, next) => {
  const normalizedUserRole = roleAliases[req.user.role] || req.user.role;
  const normalizedAllowedRoles = roles.map((role) => roleAliases[role] || role);
  const minimumRoleRank = Math.min(
    ...normalizedAllowedRoles.map((role) => roleRank[role] || Number.MAX_SAFE_INTEGER)
  );

  if (!normalizedAllowedRoles.includes(normalizedUserRole) && (roleRank[normalizedUserRole] || 0) < minimumRoleRank) {
    return res.status(403).json({ error: "Insufficient permissions" });
  }
  next();
};

/**
 * Validates the shared secret sent by the AI service for internal endpoints.
 */
const validateAISecret = (req, res, next) => {
  const secret = req.headers["x-ai-service-secret"];
  if (!secret || secret !== process.env.AI_SERVICE_SECRET) {
    return res.status(401).json({ error: "Invalid AI service secret" });
  }
  next();
};

module.exports = { authenticate, authorize, validateAISecret };
