// P3-04 step 3: rebuild the dataset text of every PDF that has failed pages, the way the
// pipeline reads it: sound pages from the text layer (unpdf), failed pages from tesseract.js.
// Usage: node scripts/ocr-pdf-pages.js <dataset folder>
// Needs pages/<id>-p<n>.png from dataset/scripts/render_pages.py. The old text is kept in
// manifests/text-before-p3-04/. Results go to manifests/pdf-ocr.json; finished PDFs are skipped.
const fs = require("fs");
const path = require("path");
const { readPdfPages } = require("../src/services/analysis/pdfText");
const { readPage, closeWorker } = require("../src/services/analysis/ocr");

async function rebuildText(datasetDir, row) {
  const pdfPath = path.join(datasetDir, "raw", row.type, `${row.id}.pdf`);
  const pages = await readPdfPages(fs.readFileSync(pdfPath));
  const confidences = [];
  for (const n of row.failedPages) {
    const image = fs.readFileSync(path.join(datasetDir, "pages", `${row.id}-p${n}.png`));
    const result = await readPage(image);
    pages[n - 1] = result.text;
    confidences.push(Math.round(result.confidence));
  }
  return { text: pages.map((page) => page.trim()).join("\n\n") + "\n", confidences };
}

function saveText(datasetDir, row, text) {
  const textPath = path.join(datasetDir, "text", row.type, `${row.id}.txt`);
  const backupDir = path.join(datasetDir, "manifests", "text-before-p3-04");
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `${row.id}.txt`);
  if (fs.existsSync(textPath) && !fs.existsSync(backupPath)) fs.copyFileSync(textPath, backupPath);
  fs.writeFileSync(textPath, text);
}

async function main() {
  const datasetDir = path.resolve(process.argv[2] || "../dataset");
  const manifests = path.join(datasetDir, "manifests");
  const rows = JSON.parse(fs.readFileSync(path.join(manifests, "pdf-text-check.json"), "utf8"));
  const outPath = path.join(manifests, "pdf-ocr.json");
  const done = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, "utf8")) : [];

  for (const row of rows.filter((r) => r.failedPages.length)) {
    if (done.some((d) => d.id === row.id)) continue;
    const started = Date.now();
    const { text, confidences } = await rebuildText(datasetDir, row);
    saveText(datasetDir, row, text);
    done.push({ id: row.id, totalPages: row.totalPages, ocrPages: row.failedPages, confidences });
    fs.writeFileSync(outPath, JSON.stringify(done, null, 1));
    console.log(`${row.id}: ${row.failedPages.length} pages OCR in ${Date.now() - started} ms`);
  }
  await closeWorker();
  console.log(`done ${done.length} PDFs`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
