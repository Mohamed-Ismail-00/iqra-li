// Step 9: turns Gemini's deadlines into Deadline records.
// A real date is kept. A relative deadline («خلال 15 يوم من الإعلان») or a date we cannot read is
// saved without a date and marked needsConfirmation, so the user sets the date themselves.
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Arabic-Indic digits to Western, so «٢٠٢٧-٠١-١٥» is read too.
function westernDigits(value) {
  return String(value).replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

// Returns a Date at midnight UTC, or null when the text is not a real calendar date.
function parseDate(value) {
  if (typeof value !== "string") return null;
  const match = DATE.exec(westernDigits(value.trim()));
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const real =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real ? date : null;
}

// items: verified deadlines [{ title, date, relativeText, clauseId }].
// Returns [{ title, date, relativeText, needsConfirmation, clauseId }]; items without a title are dropped.
function parseDeadlines(items) {
  return items
    .filter((item) => typeof item.title === "string" && item.title.trim())
    .map((item) => {
      const date = parseDate(item.date);
      const relativeText = typeof item.relativeText === "string" && item.relativeText.trim();
      return {
        title: item.title.trim().slice(0, 200),
        date,
        relativeText: relativeText ? relativeText.slice(0, 300) : null,
        needsConfirmation: date === null,
        clauseId: item.clauseId,
      };
    });
}

module.exports = { parseDeadlines, parseDate };
