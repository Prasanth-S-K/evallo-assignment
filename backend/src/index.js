const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { initDB } = require("./db");
const authMiddleware = require("./middlewares/authMiddleware");

// Routes

const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employees");
const teamRoutes = require("./routes/teams");
const logRoutes = require("./routes/logs");
const healthRoutes = require("./routes/health");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);

app.use(express.json());

// Protected Routes

app.use("/api/employees", authMiddleware, employeeRoutes);
app.use("/api/teams", authMiddleware, teamRoutes);
app.use("/api/logs", authMiddleware, logRoutes);

// Public Routes

app.use("/api/auth", authRoutes);
app.use("/api", healthRoutes);

// Initialize Database

initDB()
  .then((database) => {
    app.set("models", database.models);
    console.log("---------------HRMS Backend connected.---------------");
  })
  .catch((err) => {
    console.error("---------------Database initialization failed:", err);
    process.exit(1);
  });

// Basic Route

app.get("/", (req, res) => {
  res.json({
    message: "---------------HRMS Backend is running---------------",
    timestamp: new Date().toISOString(),
  });
});

// DB Test Route

app.get("/api/test", async (req, res) => {
  try {
    const models = req.app.get("models");

    const stats = {
      organisations: await models.Organisation.count(),
      users: await models.User.count(),
      employees: await models.Employee.count(),
      teams: await models.Team.count(),
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Protected Test Route

app.get("/api/protected-test", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Access granted to protected route",
    user: req.user,
    organisation: { id: req.organisation_id },
  });
});

// Start Server

app.listen(PORT, () => {
  console.log(`---------------Server running on port ${PORT}---------------`);
});
