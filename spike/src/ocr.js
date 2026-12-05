// Item 6: tesseract.js with the bundled Arabic data. One worker is reused while warm.
const path = require("path");
const os = require("os");
const { createWorker } = require("tesseract.js");

const LANG_PATH = path.join(__dirname, "..", "tessdata");
let workerPromise = null;
let workerInitMs = 0;

function getWorker() {
  if (!workerPromise) {
    const started = Date.now();
    workerPromise = createWorker("ara", 1, {
      langPath: LANG_PATH,
      cachePath: os.tmpdir(), // the only writable folder on Vercel
      gzip: true,
    }).then((worker) => {
      workerInitMs = Date.now() - started;
      return worker;
    });
  }
  return workerPromise;
}

// Returns the page text as lines with their boxes, plus timing and confidence.
async function readPage(image) {
  const worker = await getWorker();
  const started = Date.now();
  const { data } = await worker.recognize(image, {}, { text: true, blocks: true });
  const lines = [];
  for (const block of data.blocks || []) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        lines.push({ text: line.text.trim(), bbox: line.bbox, confidence: line.confidence });
      }
    }
  }
  return { text: data.text, lines, confidence: data.confidence, ms: Date.now() - started, workerInitMs };
}

async function closeWorker() {
  if (workerPromise) (await workerPromise).terminate();
  workerPromise = null;
}

module.exports = { readPage, closeWorker };
