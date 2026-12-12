// Small rules for showing clauses (design.md 5, PLAN.en.md 5.6).

// The mark a clause carries: "uncertain" is grey and wins over any color; "none" has no mark.
export function clauseMark(clause) {
  if (clause.uncertain) return "uncertain";
  return clause.severity && clause.severity !== "none" ? clause.severity : null;
}

// A clause's highlight is the union of its lines' boxes on its page (server: pipeline.js splitPages),
// returned in percent of the page so it scales with the image. null when the page has no boxes.
export function clauseBox(page, clause) {
  if (!page || !page.width || !page.height || clause.lineStart === null) return null;
  const boxes = page.lines
    .slice(clause.lineStart, clause.lineEnd + 1)
    .map((line) => line.box)
    .filter(Boolean);
  if (boxes.length === 0) return null;

  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.w));
  const bottom = Math.max(...boxes.map((box) => box.y + box.h));
  return {
    left: (left / page.width) * 100,
    top: (top / page.height) * 100,
    width: ((right - left) / page.width) * 100,
    height: ((bottom - top) / page.height) * 100,
  };
}

// Counts per mark for the summary: { high: 3, medium: 2, info: 0, uncertain: 1 }
export function countMarks(clauses) {
  const counts = { high: 0, medium: 0, info: 0, uncertain: 0 };
  for (const clause of clauses) {
    const mark = clauseMark(clause);
    if (mark) counts[mark] += 1;
  }
  return counts;
}

// The first words of a clause, for a box's accessible name.
export function firstWords(text, count = 6) {
  return text.split(/\s+/).filter(Boolean).slice(0, count).join(" ");
}
