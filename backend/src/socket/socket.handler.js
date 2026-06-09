const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

let _io = null;

const initSocket = (server) => {
  _io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // JWT authentication for socket connections
  _io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(" ")[1];
    if (!token) return next(new Error("Authentication required"));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  _io.on("connection", (socket) => {
    logger.info("Dashboard connected: %s (user: %s)", socket.id, socket.userId);

    // Join camera-specific rooms for targeted broadcasts
    socket.on("join_camera", (cameraId) => {
      socket.join(`camera:${cameraId}`);
      logger.info("Socket %s joined room camera:%s", socket.id, cameraId);
    });

    socket.on("leave_camera", (cameraId) => {
      socket.leave(`camera:${cameraId}`);
    });

    socket.on("disconnect", (reason) => {
      logger.info("Dashboard disconnected: %s (%s)", socket.id, reason);
    });
  });

  logger.info("Socket.io initialised.");
  return _io;
};

const getIO = () => {
  if (!_io) throw new Error("Socket.io not initialised");
  return _io;
};

module.exports = { initSocket, getIO };
