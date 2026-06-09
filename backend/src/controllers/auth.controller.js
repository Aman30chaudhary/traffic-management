const jwt = require("jsonwebtoken");
const User = require("../models/User");
const logger = require("../utils/logger");
const { writeAuditLog } = require("../utils/audit");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });

const signRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, badgeNumber, phone } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const user = await User.create({ name, email, password, role, badgeNumber, phone });
    const token = signToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Persist refresh token (hashed in production; stored as-is here for clarity)
    user.refreshTokens = [refreshToken];
    await user.save({ validateBeforeSave: false });

    await writeAuditLog(req, {
      action: "auth.register",
      target_type: "User",
      target_id: user._id.toString(),
      summary: `Registered user ${user.email}`,
      metadata: { role: user.role },
    });

    res.status(201).json({ token, refreshToken, user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password +refreshTokens");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: "Account disabled" });
    }

    user.lastLogin = new Date();
    const token = signToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Keep only the 5 most recent refresh tokens
    user.refreshTokens = [...(user.refreshTokens || []), refreshToken].slice(-5);
    await user.save({ validateBeforeSave: false });

    logger.info("User logged in: %s", email);
    await writeAuditLog(req, {
      action: "auth.login",
      target_type: "User",
      target_id: user._id.toString(),
      summary: `User login ${email}`,
      metadata: { role: user.role },
    });
    res.json({ token, refreshToken, user });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "Refresh token required" });

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("+refreshTokens");

    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const token = signToken(user._id);
    res.json({ token });
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Invalid or expired refresh token" });
    }
    next(err);
  }
};

// POST /api/auth/logout
exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await User.findById(req.user._id).select("+refreshTokens");
    user.refreshTokens = (user.refreshTokens || []).filter(t => t !== refreshToken);
    await user.save({ validateBeforeSave: false });
    await writeAuditLog(req, {
      action: "auth.logout",
      target_type: "User",
      target_id: user._id.toString(),
      summary: `User logout ${user.email}`,
    });
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ user: req.user });
};

// PATCH /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    user.password = newPassword;
    user.refreshTokens = [];
    await user.save();
    await writeAuditLog(req, {
      action: "auth.password.change",
      target_type: "User",
      target_id: user._id.toString(),
      summary: `Password changed for ${user.email}`,
    });
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
};
