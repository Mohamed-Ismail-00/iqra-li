// «اسأل عن ورقتك» (P4-18): the answer must point to a clause that exists in this document.
// Otherwise the answer is "not found" and the client shows «مش لاقي إجابة في ورقتك».
const Document = require("../models/Document");
const Clause = require("../models/Clause");
const gemini = require("../services/analysis/gemini");
const { redact } = require("../services/analysis/redact");
const { findAccess } = require("../services/documentAccess");
const withRetry = require("../utils/withRetry");
const ApiError = require("../utils/ApiError");

const NOT_FOUND_ANSWER = { found: false, answer: null, clauseId: null, clauseKey: null };

// POST /documents/:id/questions
async function askQuestion(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id).select("owner status").lean();
    if (!doc || !(await findAccess(doc, req.user)))
      throw new ApiError(404, "NOT_FOUND", "Document not found");
    if (doc.status !== "done") throw new ApiError(409, "INVALID_STATE", "The analysis is not done yet");

    const clauses = await Clause.find({ document: doc._id }).select("key text").sort("order").lean();
    const result = await withRetry(() =>
      gemini.answerQuestion({
        question: redact(req.body.question), // clause text is already redacted; the question is too
        clauses: clauses.map((clause) => ({ clauseId: clause.key, text: clause.text })),
        language: req.user.language,
      }),
    );

    const clause = result.found && clauses.find((item) => item.key === result.clauseId);
    if (!clause || typeof result.answer !== "string" || !result.answer.trim())
      return res.json(NOT_FOUND_ANSWER);
    res.json({
      found: true,
      answer: result.answer.trim().slice(0, 2000),
      clauseId: clause._id,
      clauseKey: clause.key,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { askQuestion };
