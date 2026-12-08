// P3-03: split every dataset text into clauses with the same splitter the pipeline uses,
// so training and production split text identically.
// Usage: node scripts/export-clauses.js <dataset folder> <output .jsonl>
// Reads <dataset>/text/<type>/*.txt and <dataset>/filled/<type>/*.txt.
// One JSON line per clause: { docId, type, source, templateId, clauseId, lineStart, lineEnd, text }.
const fs = require("fs");
const path = require("path");
const { splitClauses } = require("../src/services/analysis/clauseSplitter");

// source "text": an original document; "filled": a copy made by ml/src/fill_templates.py,
// named <templateId>__f<k>.txt so it stays with its template in the splits.
function listTexts(datasetDir, source) {
  const root = path.join(datasetDir, source);
  if (!fs.existsSync(root)) return [];
  const files = [];
  for (const type of fs.readdirSync(root)) {
    const folder = path.join(root, type);
    if (!fs.statSync(folder).isDirectory()) continue;
    for (const name of fs.readdirSync(folder).filter((n) => n.endsWith(".txt"))) {
      const docId = name.slice(0, -4);
      const templateId = docId.split("__f")[0];
      files.push({ docId, type, source, templateId, file: path.join(folder, name) });
    }
  }
  return files;
}

function main() {
  const datasetDir = path.resolve(process.argv[2] || "../dataset");
  const outPath = path.resolve(process.argv[3] || "../ml/data/clauses.jsonl");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const docs = [...listTexts(datasetDir, "text"), ...listTexts(datasetDir, "filled")];
  const out = fs.createWriteStream(outPath);
  let clauseCount = 0;
  for (const doc of docs) {
    const lines = fs.readFileSync(doc.file, "utf8").split(/\r?\n/);
    for (const clause of splitClauses(lines)) {
      const row = { docId: doc.docId, type: doc.type, source: doc.source, templateId: doc.templateId };
      out.write(JSON.stringify({ ...row, ...clause }) + "\n");
      clauseCount++;
    }
  }
  out.end();
  console.log(`documents ${docs.length}  clauses ${clauseCount}  output ${outPath}`);
}

main();
