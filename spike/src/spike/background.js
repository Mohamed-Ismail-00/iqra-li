// Item 3: answer 202 at once, then keep a long task running with waitUntil.
const express = require("express");
const { waitUntil } = require("@vercel/functions");
const { SpikeJob } = require("../models");
const { publish } = require("./realtime");

const router = express.Router();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

router.post("/", async (req, res) => {
  const seconds = Number(process.env.SPIKE_JOB_SECONDS) || 60;
  const job = await SpikeJob.create({ seconds });
  const channel = req.session.userId ? `spike:${req.session.userId}` : null;
  waitUntil(runJob(job._id, seconds, channel));
  res.status(202).json({ jobId: job._id, seconds });
});

router.get("/:id", async (req, res) => {
  const job = await SpikeJob.findById(req.params.id).lean();
  if (!job) return res.status(404).json({ error: "Job not found", code: "NOT_FOUND" });
  res.json(job);
});

// One step every 5 seconds, saved to the DB and published, like analysis progress.
async function runJob(jobId, seconds, channel) {
  const steps = Math.ceil(seconds / 5);
  for (let step = 1; step <= steps; step++) {
    await sleep(5000);
    await SpikeJob.updateOne({ _id: jobId }, { step });
    if (channel) await publish(channel, "job:progress", { jobId, step, steps });
  }
  await SpikeJob.updateOne({ _id: jobId }, { status: "done", finishedAt: new Date() });
}

module.exports = router;
