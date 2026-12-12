// The background job started by POST /documents and POST /documents/:id/retry (P4-05).
// It runs the pipeline, then marks the document done or failed and tells the owner.
const Document = require("../models/Document");
const { runPipeline } = require("../services/analysis/pipeline");
const realtime = require("../services/realtime");
const notifier = require("../services/notifier");

const KNOWN_CODES = ["OCR_FAILED", "AI_FAILED", "TIMEOUT", "FILE_MISSING"];

async function markFailed(doc, err) {
  // Any unexpected error (a bug, the database) is reported as an AI failure: the user can retry.
  const code = KNOWN_CODES.includes(err.code) ? err.code : "AI_FAILED";
  if (!KNOWN_CODES.includes(err.code)) console.error(`Analysis of ${doc._id} failed:`, err);
  await Document.updateOne(
    { _id: doc._id },
    { status: "failed", errorCode: code, processingMs: Date.now() - doc.startedAt.getTime() },
  );
  await realtime.publishToUser(doc.owner, "analysis:failed", { documentId: doc._id, code });
  await notifier.notify(
    doc.owner,
    "analysis_failed",
    { documentId: doc._id, title: doc.title, code },
    `/documents/${doc._id}`,
  );
}

async function analyzeDocument(documentId) {
  const doc = await Document.findById(documentId);
  if (!doc) return;

  doc.set({ status: "processing", stage: "ocr", percent: 0, errorCode: null, startedAt: new Date() });
  await doc.save();

  try {
    await runPipeline(doc);
  } catch (err) {
    await markFailed(doc, err);
    return;
  }
  await realtime.publishToUser(doc.owner, "analysis:done", { documentId: doc._id });
  await notifier.notify(
    doc.owner,
    "analysis_done",
    { documentId: doc._id, title: doc.title },
    `/documents/${doc._id}`,
  );
}

module.exports = analyzeDocument;
