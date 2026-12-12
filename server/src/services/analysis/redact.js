// Step 3: hide personal numbers before any text leaves our server or is saved (PLAN.en.md 4.2).
// Digits can be Western (0-9) or Arabic-Indic (٠-٩). The order matters: longer, more specific
// patterns go first, so a national id is not also counted as an account number.
const D = "[0-9٠-٩]";
const NOT_DIGIT_BEFORE = `(?<!${D})`;
const NOT_DIGIT_AFTER = `(?!${D})`;

const RULES = [
  { label: "[EMAIL]", pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  // IBAN: two letters, two check digits, then 10-30 letters or digits (Egypt: EG + 27 digits).
  { label: "[IBAN]", pattern: /\b[A-Z]{2}[0-9]{2}(?:\s?[A-Z0-9]){10,30}\b/g },
  // Egyptian national id: 14 digits starting with 2 or 3 (born in the 1900s or 2000s).
  { label: "[NATIONAL_ID]", pattern: new RegExp(`${NOT_DIGIT_BEFORE}[23٢٣]${D}{13}${NOT_DIGIT_AFTER}`, "g") },
  // Egyptian mobile: 01x then 8 digits, with an optional +20 / 0020 and spaces or dashes.
  {
    label: "[PHONE]",
    pattern: new RegExp(
      `${NOT_DIGIT_BEFORE}(?:(?:\\+|00)(?:20|٢٠)[\\s-]?)?[0٠]?[1١][0125٠١٢٥](?:[\\s-]?${D}){8}${NOT_DIGIT_AFTER}`,
      "g",
    ),
  },
  // Account or card numbers: 10 to 24 digits, possibly in groups split by spaces or dashes.
  {
    label: "[ACCOUNT]",
    pattern: new RegExp(`${NOT_DIGIT_BEFORE}${D}(?:[\\s-]?${D}){9,23}${NOT_DIGIT_AFTER}`, "g"),
  },
];

function redact(text) {
  let result = String(text);
  for (const rule of RULES) result = result.replace(rule.pattern, rule.label);
  return result;
}

module.exports = { redact };
