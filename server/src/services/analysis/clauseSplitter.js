// Splits document lines into clauses. Written once and used by both the analysis
// pipeline and scripts/export-clauses.js, so training and production split text the same way.

const ORDINALS = ["أول", "اول", "ثاني", "ثالث", "رابع", "خامس", "سادس", "سابع", "ثامن", "تاسع", "عاشر"];

// «البند الأول» / «بند 3» / «المادة 5»
const CLAUSE_WORD = /^(البند|بند|المادة|مادة)(\s|$)/;
// «أولاً:» «ثانيا -» «ثالثًا»: an ordinal at the start, alone or followed by a separator
const ORDINAL_START = new RegExp(`^(${ORDINALS.join("|")})(ا\u064B|\u064Bا|ا)(\\s*[:\\-–.)]|\\s|$)`);
// «1-» «2)» «(3)» «٤.» «5:»; not a date like 15/3/2025 and not a decimal like 1.5
const NUMBER_START = /^[([]?[0-9٠-٩]{1,2}\s*[)\].\-–:](?![0-9٠-٩])/;
// «- » «• » «* »; a line of dashes or dots is not a bullet
const BULLET_START = /^[-•*▪●]\s+[^\s\-.]/;

// Removes tatweel, Markdown headings («## ») and bold marks («**») from the start
// so the patterns above can match.
function cleanStart(line) {
  return line
    .replace(/ـ/g, "")
    .replace(/^[\s#>]+/, "")
    .replace(/^(\*\*|__)\s*/, "")
    .trim();
}

function isClauseStart(line) {
  const text = cleanStart(line);
  return (
    CLAUSE_WORD.test(text) || ORDINAL_START.test(text) || NUMBER_START.test(text) || BULLET_START.test(text)
  );
}

// lines: array of strings (one per line). Returns
// [{ clauseId: "c1", lineStart, lineEnd, text }], line numbers counted from 0.
// Text before the first heading is its own clause; with no heading the whole text is one clause.
function splitClauses(lines) {
  const clauses = [];
  let current = null;

  lines.forEach((line, index) => {
    const text = String(line).trim();
    if (!text) return;
    if (!current || isClauseStart(text)) {
      current = { lineStart: index, lineEnd: index, parts: [] };
      clauses.push(current);
    }
    current.lineEnd = index;
    current.parts.push(text);
  });

  return clauses.map((clause, i) => ({
    clauseId: `c${i + 1}`,
    lineStart: clause.lineStart,
    lineEnd: clause.lineEnd,
    text: clause.parts.join("\n"),
  }));
}

module.exports = { splitClauses, isClauseStart };
