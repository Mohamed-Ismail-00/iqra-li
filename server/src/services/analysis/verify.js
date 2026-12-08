// Step 8: Gemini's answer is checked before anything is saved (PLAN.en.md 4.2).
// - the shape of 5.5 (a wrong shape is an AI failure, retried once);
// - every clauseId exists; unknown ones are dropped;
// - text quoted «like this» must really be in the clause;
// - when Model B ran and disagrees with Gemini about the risk, the clause is "uncertain".
const { RISK_CODES } = require("./riskCodes");

const SEVERITIES = ["high", "medium", "info", "none"];

function checkShape(raw) {
  const ok =
    raw &&
    typeof raw.summary === "string" &&
    Array.isArray(raw.obligations) &&
    Array.isArray(raw.deadlines) &&
    Array.isArray(raw.clauses);
  if (!ok) throw new Error("Gemini answer does not have the expected shape");
}

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Compares text without diacritics, tatweel and extra spaces.
function simplify(value) {
  return String(value)
    .normalize("NFKC")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function quotesExist(explanation, clauseText) {
  const quotes = String(explanation).match(/«([^»]+)»/g) || [];
  const source = simplify(clauseText);
  return quotes.every((quote) => source.includes(simplify(quote.slice(1, -1))));
}

// Model B flags some codes for a clause; Gemini gives its own. They agree when both see no risk,
// or when they share at least one code.
function modelAgrees(modelCodes, geminiCodes) {
  if (!modelCodes) return true; // Model B is off
  if (modelCodes.length === 0 && geminiCodes.length === 0) return true;
  return geminiCodes.some((code) => modelCodes.includes(code));
}

function checkClause(entry, clause, modelCodes) {
  const categories = Array.isArray(entry.categories)
    ? [...new Set(entry.categories.filter((code) => RISK_CODES.includes(code)))]
    : [];
  const result = {
    plain: text(entry.plain, 2000),
    whyRisky: text(entry.whyRisky, 2000),
    whatToDo: text(entry.whatToDo, 2000),
    categories,
    severity: SEVERITIES.includes(entry.severity) ? entry.severity : "none",
  };
  const quoted = [result.plain, result.whyRisky, result.whatToDo].join(" ");
  result.uncertain = !quotesExist(quoted, clause.text) || !modelAgrees(modelCodes, categories);
  return result;
}

// clauses: [{ clauseId, text }]; modelCodes: { c1: ["late_fee"], ... } or null when Model B is off.
// Returns { summary, obligations, deadlines, clauses: { c1: {...} } }.
function verifyAnalysis(raw, clauses, modelCodes = null) {
  checkShape(raw);
  const byId = new Map(clauses.map((clause) => [clause.clauseId, clause]));
  const checked = {};
  for (const entry of raw.clauses) {
    const clause = entry && byId.get(entry.clauseId);
    if (clause && !checked[entry.clauseId]) {
      checked[entry.clauseId] = checkClause(entry, clause, modelCodes && (modelCodes[entry.clauseId] || []));
    }
  }
  return {
    summary: text(raw.summary, 3000),
    obligations: raw.obligations.map((item) => text(item, 500)).filter(Boolean),
    deadlines: raw.deadlines.filter((deadline) => deadline && byId.has(deadline.clauseId)),
    clauses: checked,
  };
}

module.exports = { verifyAnalysis, checkShape };
