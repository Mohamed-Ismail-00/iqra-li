// Item 6 on Vercel: read an uploaded page (by Cloudinary id) and time it.
const express = require("express");
const { readPage } = require("../ocr");
const { pageUrl } = require("./uploads");

const router = express.Router();

router.post("/", async (req, res) => {
  const { publicId } = req.body;
  const page = Number(req.body.page) || 1;
  if (!publicId || !publicId.startsWith("spike/")) {
    return res.status(400).json({ error: "publicId must be in the spike folder", code: "VALIDATION" });
  }
  const started = Date.now();
  const response = await fetch(pageUrl(publicId, page));
  if (!response.ok) {
    return res.status(502).json({ error: `Cloudinary returned ${response.status}`, code: "UPSTREAM" });
  }
  const image = Buffer.from(await response.arrayBuffer());
  const fetchMs = Date.now() - started;
  const result = await readPage(image);
  res.json({
    fetchMs,
    workerInitMs: result.workerInitMs,
    ocrMs: result.ms,
    confidence: result.confidence,
    lines: result.lines.length,
    firstLines: result.lines.slice(0, 5).map((line) => line.text),
  });
});

module.exports = router;
