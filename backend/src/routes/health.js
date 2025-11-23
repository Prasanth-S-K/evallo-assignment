const express = require("express");
const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "OK",
    message: "HRMS Backend is running",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
