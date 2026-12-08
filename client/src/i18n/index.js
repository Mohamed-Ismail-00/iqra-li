// Translations without a library (P5-11): t("auth.email") or t("pagination.pageOf", { page: 2, total: 5 }).
import ar from "./ar.json";
import en from "./en.json";

const dictionaries = { ar, en };

// "auth.email" -> dictionary.auth.email
function lookup(dictionary, key) {
  return key.split(".").reduce((node, part) => (node === undefined ? undefined : node[part]), dictionary);
}

export function translate(language, key, params = {}) {
  const text = lookup(dictionaries[language] || ar, key);
  if (typeof text !== "string") return key; // a missing key shows itself, so it is easy to spot
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

// Server error codes become "errors.<code>"; an unknown code gets the generic message.
export function errorMessage(language, code) {
  const key = `errors.${code}`;
  const text = translate(language, key);
  return text === key ? translate(language, "errors.UNKNOWN") : text;
}

// Western digits in both languages (design.md 3.2); month names follow the language.
const locales = { ar: "ar-EG-u-nu-latn", en: "en-GB" };

export function formatDate(language, value) {
  const options = { day: "numeric", month: "short", year: "numeric" };
  return new Intl.DateTimeFormat(locales[language], options).format(new Date(value));
}

export function formatNumber(language, value) {
  return new Intl.NumberFormat(locales[language]).format(value);
}
