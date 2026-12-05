const mongoose = require("mongoose");

// A background task the spike runs after answering 202.
const spikeJobSchema = new mongoose.Schema(
  {
    seconds: { type: Number, required: true },
    step: { type: Number, default: 0 },
    status: { type: String, enum: ["running", "done"], default: "running" },
    finishedAt: Date,
  },
  { timestamps: true }
);

// One row each time the cron route is called with the right secret.
const cronHitSchema = new mongoose.Schema({ source: String }, { timestamps: true });

const SpikeJob = mongoose.models.SpikeJob || mongoose.model("SpikeJob", spikeJobSchema);
const CronHit = mongoose.models.CronHit || mongoose.model("CronHit", cronHitSchema);

module.exports = { SpikeJob, CronHit };
