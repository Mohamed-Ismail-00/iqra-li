// Step 10: save clauses, deadlines and the document result. A retry replaces the old AI results.
const Clause = require("../../models/Clause");
const Deadline = require("../../models/Deadline");
const RiskCategory = require("../../models/RiskCategory");

const RANK = { none: 0, info: 1, medium: 2, high: 3 };
const EMPTY = { plain: "", whyRisky: "", whatToDo: "", categories: [], severity: "none", uncertain: false };

// Uncertain clauses show grey, never red (PLAN.en.md 5.6), so they do not raise the document severity.
function highestSeverity(results) {
  let highest = "none";
  for (const result of results) {
    if (!result.uncertain && RANK[result.severity] > RANK[highest]) highest = result.severity;
  }
  return highest;
}

async function saveClauses(doc, clauses, verified) {
  const categories = await RiskCategory.find().select("key").lean();
  const idByKey = Object.fromEntries(categories.map((category) => [category.key, category._id]));

  await Clause.deleteMany({ document: doc._id });
  return Clause.insertMany(
    clauses.map((clause, index) => {
      const result = verified.clauses[clause.clauseId] || EMPTY;
      return {
        document: doc._id,
        order: index + 1,
        key: clause.clauseId,
        text: clause.text,
        page: clause.page,
        lineStart: clause.lineStart,
        lineEnd: clause.lineEnd,
        plain: result.plain,
        whyRisky: result.whyRisky,
        whatToDo: result.whatToDo,
        categories: result.categories.map((key) => idByKey[key]).filter(Boolean),
        severity: result.severity,
        uncertain: result.uncertain,
      };
    }),
  );
}

async function saveDeadlines(doc, deadlines, savedClauses) {
  const clauseIdByKey = new Map(savedClauses.map((clause) => [clause.key, clause._id]));
  await Deadline.deleteMany({ document: doc._id, source: "ai" });
  await Deadline.insertMany(
    deadlines.map((deadline) => ({
      document: doc._id,
      user: doc.owner,
      clause: clauseIdByKey.get(deadline.clauseId) || null,
      title: deadline.title,
      date: deadline.date,
      relativeText: deadline.relativeText,
      needsConfirmation: deadline.needsConfirmation,
      source: "ai",
    })),
  );
}

async function saveResults(doc, { pages, type, clauses, verified, deadlines, processingMs }) {
  const savedClauses = await saveClauses(doc, clauses, verified);
  await saveDeadlines(doc, deadlines, savedClauses);

  doc.set({
    pages,
    type: type.type ? type.type._id : null,
    typeConfidence: type.confidence,
    typeNeedsConfirmation: type.needsConfirmation,
    summary: verified.summary,
    obligations: verified.obligations,
    highestSeverity: highestSeverity(clauses.map((clause) => verified.clauses[clause.clauseId] || EMPTY)),
    status: "done",
    stage: "save",
    percent: 100,
    errorCode: null,
    processingMs,
  });
  await doc.save();
}

module.exports = { saveResults, highestSeverity };
