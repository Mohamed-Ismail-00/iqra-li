// P3-14: character error rate (CER) of tesseract.js on clean scans and on phone-like photos.
// Usage (from server/): node scripts/measure-photo-ocr.js <dataset folder> <report .md>
// Reads the images in <dataset>/photos-sim/ (ml/src/simulate_photos.py). The ground truth is the page's
// text layer read by unpdf, the same reader the pipeline uses for sound pages.
const fs = require("fs");
const path = require("path");
const { readPage, closeWorker } = require("../src/services/analysis/ocr");
const { readPdfPages } = require("../src/services/analysis/pdfText");

// Compare letters only: no spaces, marks or punctuation; one form for alef, yaa and taa marbuta.
function normalize(text) {
  return text
    .normalize("NFKC")
    .replace(/[ً-ْـ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

function cer(truth, text) {
  const t = normalize(truth);
  return t.length ? editDistance(t, normalize(text)) / t.length : 0;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

async function truthOf(datasetDir, page) {
  const [, id, n] = page.page.match(/^(.*)-p(\d+)$/);
  const pages = await readPdfPages(fs.readFileSync(path.join(datasetDir, "raw", page.type, `${id}.pdf`)));
  return pages[Number(n) - 1];
}

async function measure(folder, pages) {
  const rows = [];
  for (const page of pages) {
    const truth = await truthOf(path.dirname(folder), page);
    const row = { page: page.page, type: page.type };
    const texts = {};
    for (const [kind, file] of [
      ["clean", `${page.page}-clean.png`],
      ["photo", `${page.page}-photo.jpg`],
    ]) {
      const started = Date.now();
      const result = await readPage(fs.readFileSync(path.join(folder, file)));
      texts[kind] = result.text;
      row[kind] = { cer: cer(truth, result.text), confidence: result.confidence, ms: Date.now() - started };
    }
    // What the camera alone costs: the photo's reading against the clean scan's reading.
    row.photo.vsClean = cer(texts.clean, texts.photo);
    rows.push(row);
    console.log(`${row.page}: clean ${row.clean.cer.toFixed(3)}, photo ${row.photo.cer.toFixed(3)}`);
  }
  return rows;
}

// A page whose clean scan already differs a lot from its text layer has an unreliable reference
// (English page, or a text layer in another order); it is reported apart.
const RELIABLE = 0.35;

function summaryRow(label, rows, get) {
  const values = rows.map(get);
  const mean = values.reduce((a, b) => a + b, 0) / Math.max(values.length, 1);
  return `| ${label} | ${rows.length} | ${median(values).toFixed(3)} | ${mean.toFixed(3)} |`;
}

function report(rows) {
  const reliable = rows.filter((r) => r.clean.cer <= RELIABLE);
  const lines = [
    "# 04 — OCR on phone-like photos (`P3-14`, simulated)",
    "",
    `${rows.length} pages from dataset PDFs whose text layer passed the P3-04 check. Each page is read by`,
    "`tesseract.js` (the pipeline's `ocr.js`) as a 200 dpi scan and as a simulated phone photo (tilt up to 4°,",
    "perspective, uneven light, shadow band, blur, noise, JPEG 60–80). The reference is the page's text layer",
    "(unpdf, NFKC). CER compares letters and digits only. **Simulated photos, not real ones.**",
    "",
    "| Measure | Pages | Median CER | Mean CER |",
    "|---|---|---|---|",
    summaryRow("Clean scan vs text layer, all pages", rows, (r) => r.clean.cer),
    summaryRow("Photo vs text layer, all pages", rows, (r) => r.photo.cer),
    summaryRow(
      `Clean scan vs text layer, reliable pages (clean CER ≤ ${RELIABLE})`,
      reliable,
      (r) => r.clean.cer,
    ),
    summaryRow("Photo vs text layer, reliable pages", reliable, (r) => r.photo.cer),
    summaryRow("**Photo vs clean scan reading** (camera effect only)", rows, (r) => r.photo.vsClean),
    "",
    `Median OCR confidence: clean ${Math.round(median(rows.map((r) => r.clean.confidence)))}, photo ${Math.round(median(rows.map((r) => r.photo.confidence)))}.`,
    `Median time per page: ${(median(rows.map((r) => r.photo.ms)) / 1000).toFixed(1)} s.`,
    "",
    "| Page | Type | CER clean | CER photo | Photo vs clean | Confidence photo |",
    "|---|---|---|---|---|---|",
  ];
  for (const r of rows) {
    lines.push(
      `| ${r.page} | ${r.type} | ${r.clean.cer.toFixed(3)} | ${r.photo.cer.toFixed(3)} | ${r.photo.vsClean.toFixed(3)} | ${Math.round(r.photo.confidence)} |`,
    );
  }
  return lines.join("\n") + "\n";
}

async function main() {
  const folder = path.join(path.resolve(process.argv[2] || "../dataset"), "photos-sim");
  const out = path.resolve(process.argv[3] || "../ml/reports/04_photo_ocr.md");
  const pages = JSON.parse(fs.readFileSync(path.join(folder, "truth.json"), "utf8"));
  const rows = await measure(folder, pages);
  await closeWorker();
  fs.writeFileSync(out, report(rows));
  console.log(report(rows).split("\n").slice(7, 17).join("\n"));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
