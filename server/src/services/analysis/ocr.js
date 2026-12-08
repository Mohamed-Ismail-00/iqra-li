// OCR with tesseract.js and the bundled Arabic data (no download at runtime).
// One worker is reused while the instance is warm.
const path = require("path");
const os = require("os");
const { createWorker } = require("tesseract.js");

const LANG_PATH = path.join(__dirname, "..", "..", "..", "ml-models", "tessdata");
let workerPromise = null;

function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker("ara", 1, {
      langPath: LANG_PATH,
      cachePath: os.tmpdir(), // the only writable folder on Vercel
      gzip: true,
    });
  }
  return workerPromise;
}

// image: Buffer (PNG or JPEG). Returns { text, lines: [{ text, bbox, confidence }], confidence }.
async function readPage(image) {
  const worker = await getWorker();
  const { data } = await worker.recognize(image, {}, { blocks: true });
  const lines = [];
  for (const block of data.blocks || []) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        const text = line.text.trim();
        if (text) lines.push({ text, bbox: line.bbox, confidence: line.confidence });
      }
    }
  }
  return { text: lines.map((line) => line.text).join("\n"), lines, confidence: data.confidence };
}

async function closeWorker() {
  if (workerPromise) await (await workerPromise).terminate();
  workerPromise = null;
}

module.exports = { readPage, closeWorker };
