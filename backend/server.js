/**
 * Express + Socket.io server entry point.
 * Initialises DB, mounts routes, and starts the HTTP server.
 */

require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./src/config/db");
const logger = require("./src/utils/logger");
const { initSocket } = require("./src/socket/socket.handler");
const { corsOptions } = require("./src/config/security");

// Route imports
const authRoutes = require("./src/routes/auth.routes");
const challanRoutes = require("./src/routes/challan.routes");
const vehicleRoutes = require("./src/routes/vehicle.routes");
const cameraRoutes = require("./src/routes/camera.routes");
const dashboardRoutes = require("./src/routes/dashboard.routes");
const eventRoutes = require("./src/routes/event.routes");

// ── App setup ────────────────────────────────────────────────────────────────

const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// ── Global middleware ─────────────────────────────────────────────────────────

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("combined", { stream: { write: msg => logger.http(msg.trim()) } }));

// Rate limiting — 200 requests per minute per IP
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
}));

// ── Routes ────────────────────────────────────────────────────────────────────

app.use("/api/auth", authRoutes);
app.use("/api/challans", challanRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/cameras", cameraRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);

// Health check
app.get("/health", (_req, res) => res.json({ status: "ok", ts: Date.now() }));

// 404 handler
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

// Global error handler
app.use((err, _req, res, _next) => {
  logger.error(err.stack || err.message);
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || "Internal server error" });
});

// ── Socket.io ────────────────────────────────────────────────────────────────

initSocket(server);

// ── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});
