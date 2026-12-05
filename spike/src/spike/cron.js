// Item 7: Vercel Cron calls a route protected by CRON_SECRET.
const express = require("express");
const { CronHit } = require("../models");

const router = express.Router();

// Vercel sends "Authorization: Bearer <CRON_SECRET>" on every cron call.
function requireCronSecret(req, res, next) {
  const expected = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || req.get("authorization") !== expected) {
    return res.status(401).json({ error: "Bad cron secret", code: "UNAUTHORIZED" });
  }
  next();
}

router.get("/spike", requireCronSecret, async (req, res) => {
  const hit = await CronHit.create({ source: req.get("user-agent") });
  res.json({ ok: true, at: hit.createdAt });
});

router.get("/spike/hits", async (req, res) => {
  const hits = await CronHit.find().sort("-createdAt").limit(10).lean();
  res.json({ items: hits });
});

module.exports = router;
