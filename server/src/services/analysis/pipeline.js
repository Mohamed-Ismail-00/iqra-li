// The analysis steps of PLAN.en.md 4.2, in order. Called by jobs/analyzeDocument.js.
// Each step saves stage and percent on the document and publishes analysis:progress (P4-16),
// and the whole run stops with TIMEOUT after 240 s, well inside the 300 s function limit (P4-17).
const Document = require("../../models/Document");
const DocumentType = require("../../models/DocumentType");
const realtime = require("../realtime");
const withRetry = require("../../utils/withRetry");
const AnalysisError = require("./AnalysisError");
const { readPages } = require("./readPages");
const { redact } = require("./redact");
const { classifyType } = require("./typeClassifier");
const { splitClauses } = require("./clauseSplitter");
const clauseModel = require("./clauseModel");
const gemini = require("./gemini");
const { verifyAnalysis, checkShape } = require("./verify");
const { parseDeadlines } = require("./deadlines");
const { saveResults } = require("./saveResults");

const TIME_LIMIT_MS = 240 * 1000;
const MIN_TYPE_CONFIDENCE = 0.6;

// Runs one step; an unexpected error becomes the step's failure code.
async function step(code, fn) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AnalysisError) throw err;
    console.error(`Analysis step failed (${code}):`, err.message);
    throw new AnalysisError(code, err.message);
  }
}

// Step 3: lines are redacted before they are saved, split or sent anywhere.
function redactPages(pages) {
  for (const page of pages) {
    page.lines = page.lines.map((line) => ({ ...line, text: redact(line.text) }));
  }
}

// Step 4: Model A. Low confidence asks the user to confirm; any failure means "other".
async function findType(pages) {
  let key = "other";
  let confidence = null;
  try {
    const text = pages.map((page) => page.lines.map((line) => line.text).join("\n")).join("\n");
    ({ type: key, confidence } = classifyType(text));
  } catch (err) {
    console.error("Type classifier failed:", err.message);
  }
  const type =
    (await DocumentType.findOne({ key, isActive: true })) || (await DocumentType.findOne({ key: "other" }));
  return { type, confidence, needsConfirmation: confidence === null || confidence < MIN_TYPE_CONFIDENCE };
}

// Step 5: clauses page by page, numbered c1, c2... across the document. A clause stays on one page,
// so its highlight is the union of its lines' boxes on that page.
function splitPages(pages) {
  const clauses = [];
  for (const page of pages) {
    const texts = page.lines.map((line) => line.text);
    let parts;
    try {
      parts = splitClauses(texts);
    } catch {
      parts = texts.length ? [{ lineStart: 0, lineEnd: texts.length - 1, text: texts.join("\n") }] : [];
    }
    for (const part of parts) {
      const { lineStart, lineEnd } = part;
      clauses.push({
        clauseId: `c${clauses.length + 1}`,
        page: page.number,
        lineStart,
        lineEnd,
        text: part.text.slice(0, 5000),
      });
    }
  }
  return clauses;
}

// Step 7: one Gemini call for the whole document; a wrong shape counts as a failure and is retried.
function explain(clauses, type, language) {
  return withRetry(async () => {
    const raw = await gemini.explainDocument({
      clauses,
      typeKey: type.key,
      typeHints: type.promptHints,
      language,
    });
    checkShape(raw);
    return raw;
  });
}

function progressReporter(doc, totalPages) {
  return async (stage, percent, page = null) => {
    await Document.updateOne({ _id: doc._id }, { stage, percent });
    await realtime.publishToUser(doc.owner, "analysis:progress", {
      documentId: doc._id,
      stage,
      page,
      totalPages,
      percent,
    });
  };
}

async function runPipeline(doc) {
  const startedAt = Date.now();
  const checkTime = () => {
    if (Date.now() - startedAt > TIME_LIMIT_MS)
      throw new AnalysisError("TIMEOUT", "Analysis took over 240 s");
  };
  const totalPages = doc.files.reduce((sum, file) => sum + file.pageCount, 0);
  const progress = progressReporter(doc, totalPages);
  const onPage = (n) => progress("ocr", 5 + Math.round((45 * (n - 1)) / totalPages), n);

  const pages = await step("OCR_FAILED", () => readPages(doc, { onPage, checkTime }));
  redactPages(pages);
  checkTime();
  await progress("classify", 50);
  const type = await findType(pages);
  await progress("split", 55);
  const clauses = splitPages(pages);
  if (clauses.length === 0) throw new AnalysisError("OCR_FAILED", "No text found on any page");
  await progress("score", 60);
  const modelCodes = await clauseModel.scoreClauses(clauses, type.type);
  checkTime();
  await progress("explain", 65);
  const raw = await step("AI_FAILED", () => explain(clauses, type.type, doc.language));
  checkTime();
  await progress("verify", 90);
  const verified = verifyAnalysis(raw, clauses, modelCodes);
  const deadlines = parseDeadlines(verified.deadlines);
  await progress("save", 95);
  await saveResults(doc, { pages, type, clauses, verified, deadlines, processingMs: Date.now() - startedAt });
}

module.exports = { runPipeline, splitPages, redactPages };
