// Local OCR benchmark: time tesseract.js per page and estimate the character error rate
// against the PDF text layer. Usage: node scripts/ocr-bench.js <source.pdf> <image>...
const fs = require("fs");
const path = require("path");
const { readPage, closeWorker } = require("../src/ocr");

// Compare Arabic letters only: drop Latin, digits, spaces, punctuation and diacritics.
function arabicOnly(text) {
  return text.normalize("NFKC").replace(/[ً-ْـ]/g, "").replace(/[^ء-ي]/g, "");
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

// The reference is either a PDF (its text layer through unpdf) or a folder of p1.txt, p2.txt...
async function pdfPages(pdfPath) {
  if (!pdfPath.endsWith(".pdf")) {
    const files = fs.readdirSync(pdfPath).filter((name) => /^p\d+\.txt$/.test(name));
    const text = files.map((_, i) => fs.readFileSync(path.join(pdfPath, `p${i + 1}.txt`), "utf8"));
    return { totalPages: text.length, text, ms: 0 };
  }
  const { extractText, getDocumentProxy } = await import("unpdf");
  const started = Date.now();
  const pdf = await getDocumentProxy(new Uint8Array(fs.readFileSync(pdfPath)));
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  return { totalPages, text, ms: Date.now() - started };
}

async function main() {
  const [pdfPath, ...images] = process.argv.slice(2);
  const reference = await pdfPages(pdfPath);
  console.log(`unpdf: ${reference.totalPages} pages in ${reference.ms} ms`);
  const rows = [];
  for (const image of images) {
    const pageNumber = Number(path.basename(image).match(/-p(\d+)-/)[1]);
    const result = await readPage(fs.readFileSync(image));
    const expected = arabicOnly(reference.text[pageNumber - 1]);
    const cer = editDistance(arabicOnly(result.text), expected) / expected.length;
    rows.push({
      image: path.basename(image),
      workerInitMs: result.workerInitMs,
      ocrMs: result.ms,
      confidence: Math.round(result.confidence),
      lines: result.lines.length,
      arabicCer: `${(cer * 100).toFixed(1)}%`,
    });
  }
  console.table(rows);
  await closeWorker();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
