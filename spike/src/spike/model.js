// Item 8: can a BERT-size ONNX model load and run inside the function?
// SPIKE_MODEL is a public stand-in of about Model B's size until Model B is trained.
const express = require("express");
const os = require("os");
const path = require("path");

const router = express.Router();
let classifier = null;
let loadMs = 0;

async function getClassifier() {
  if (!classifier) {
    const started = Date.now();
    const { pipeline, env } = await import("@huggingface/transformers");
    env.cacheDir = path.join(os.tmpdir(), "hf"); // download once per instance into /tmp
    const model = process.env.SPIKE_MODEL || "Xenova/bert-base-multilingual-uncased-sentiment";
    classifier = await pipeline("text-classification", model, { dtype: "q8" });
    loadMs = Date.now() - started;
  }
  return classifier;
}

router.get("/", async (req, res) => {
  const cold = !classifier;
  const run = await getClassifier();
  const started = Date.now();
  const output = await run("يلتزم المستأجر بسداد غرامة تأخير قدرها 2% عن كل شهر.");
  res.json({ cold, loadMs, inferenceMs: Date.now() - started, output });
});

module.exports = router;
