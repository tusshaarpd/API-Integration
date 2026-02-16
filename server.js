const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARE ============
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
};
app.use(cors(corsOptions));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
  next();
});

// ============ ROUTES ============

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Welcome endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to API Integration Guide",
    version: "1.0.0",
    documentation: "See README.md",
    endpoints: {
      health: "/health",
      users: "/api/v1/users",
      auth: "/api/v1/auth"
    }
  });
});

// API Routes
const userRoutes = require("./routes/users");
const authRoutes = require("./routes/auth");

app.use("/api/v1/users", userRoutes);
app.use("/api/v1/auth", authRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.path,
    method: req.method
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({
    error: message,
    status: status,
    timestamp: new Date().toISOString()
  });
});

// ============ START SERVER ============
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║  API Integration Guide - Server Running  ║
╠══════════════════════════════════════════╣
║ ✓ Port: ${PORT}
║ ✓ Environment: ${process.env.NODE_ENV || "development"}
║ ✓ API: http://localhost:${PORT}/api/v1
║ ✓ Docs: http://localhost:${PORT}/
╚══════════════════════════════════════════╝
  `);
});

module.exports = app;
