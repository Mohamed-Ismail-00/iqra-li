// P3-04 step 1: run the pipeline's "text layer is sound" check on every PDF in the dataset.
// Usage: node scripts/check-pdf-text.js <dataset folder>
// Writes <dataset>/manifests/pdf-text-check.json: one row per PDF with its failed pages.
const fs = require("fs");
const path = require("path");
const { checkPageText, readPdfPages } = require("../src/services/analysis/pdfText");

function listPdfs(datasetDir) {
  const rawDir = path.join(datasetDir, "raw");
  const files = [];
  for (const type of fs.readdirSync(rawDir)) {
    for (const name of fs.readdirSync(path.join(rawDir, type))) {
      if (name.endsWith(".pdf"))
        files.push({ id: name.slice(0, -4), type, file: path.join(rawDir, type, name) });
    }
  }
  return files;
}

async function checkPdf(pdf) {
  let pages;
  try {
    pages = await readPdfPages(fs.readFileSync(pdf.file));
  } catch (err) {
    return { id: pdf.id, type: pdf.type, error: err.message, totalPages: 0, failedPages: [] };
  }
  const failedPages = [];
  pages.forEach((text, i) => {
    if (!checkPageText(text).sound) failedPages.push(i + 1);
  });
  return { id: pdf.id, type: pdf.type, totalPages: pages.length, failedPages };
}

async function main() {
  const datasetDir = path.resolve(process.argv[2] || "../dataset");
  const rows = [];
  for (const pdf of listPdfs(datasetDir)) rows.push(await checkPdf(pdf));

  const out = path.join(datasetDir, "manifests", "pdf-text-check.json");
  fs.writeFileSync(out, JSON.stringify(rows, null, 1));

  const pages = rows.reduce((sum, r) => sum + r.totalPages, 0);
  const failed = rows.reduce((sum, r) => sum + r.failedPages.length, 0);
  const docsWithFailures = rows.filter((r) => r.failedPages.length).length;
  console.log(
    `pdfs ${rows.length}  pages ${pages}  failed pages ${failed}  pdfs with failures ${docsWithFailures}`,
  );
  console.log(`errors ${rows.filter((r) => r.error).length}  report ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
