// P0-08 hosting spike: one Express app, exported for Vercel (no listen here).
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const { connectDb, requireDb } = require("./db");

const bootAt = Date.now();
let firstRequest = true;

const app = express();
app.set("trust proxy", 1); // Vercel runs behind a proxy; needed for Secure cookies
app.use(express.json({ limit: "1mb" }));

// Health first, before the DB middleware, so it can report "db: down" instead of failing.
app.get("/api/health", async (req, res) => {
  const cold = firstRequest;
  firstRequest = false;
  try {
    await connectDb();
    res.json({ status: "ok", db: "up", cold, sinceBootMs: Date.now() - bootAt });
  } catch {
    res.status(503).json({ status: "error", db: "down", cold });
  }
});

app.use(requireDb);
app.use(session(sessionOptions()));

app.use("/api/spike/session", require("./spike/session"));
app.use("/api/spike/background", require("./spike/background"));
app.use("/api/spike/realtime", require("./spike/realtime"));
app.use("/api/spike/uploads", require("./spike/uploads"));
app.use("/api/spike/ocr", require("./spike/ocr"));
app.use("/api/spike/model", require("./spike/model"));
app.use("/api/cron", require("./spike/cron"));

app.use((req, res) => {
  res.status(404).json({ error: "Not found", code: "NOT_FOUND" });
});

// Express 5 sends errors thrown in async routes here.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message, code: err.code || "SERVER_ERROR" });
});

function sessionOptions() {
  const { MongoStore } = require("connect-mongo");
  const isProd = process.env.NODE_ENV === "production";
  return {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      clientPromise: connectDb().then(() => mongoose.connection.getClient()),
    }),
    cookie: { httpOnly: true, secure: isProd, sameSite: "strict", maxAge: 60 * 60 * 1000 },
  };
}

module.exports = app;
