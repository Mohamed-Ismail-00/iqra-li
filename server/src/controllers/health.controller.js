const mongoose = require("mongoose");
const { connectToDb } = require("../config/db");
const { version } = require("../config/env");

// GET /api/health: 200 when the database answers a ping, 503 otherwise.
async function getHealth(req, res) {
  try {
    await connectToDb();
    await mongoose.connection.db.admin().ping();
    res.json({ status: "ok", db: "up", version });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res.status(503).json({ error: "Database not connected", code: "DB_DOWN" });
  }
}

module.exports = { getHealth };
