// PATCH /clauses/:id and POST /documents/:id/clauses: what a reviewer may change (FR-34).
const { validationError, isText, checkAllowedFields } = require("./common");

const SEVERITIES = ["high", "medium", "info", "none"];
const TEXT_FIELDS = ["plain", "whyRisky", "whatToDo"];

function checkCommonFields(body, details) {
  for (const field of TEXT_FIELDS) {
    if (body[field] !== undefined && !isText(body[field], 0, 2000)) {
      details.push({ field, message: `${field} must be at most 2000 characters` });
    }
  }
  if (body.severity !== undefined && !SEVERITIES.includes(body.severity)) {
    details.push({ field: "severity", message: `severity must be one of: ${SEVERITIES.join(", ")}` });
  }
  const keysOk =
    Array.isArray(body.categories) &&
    body.categories.length <= 12 &&
    body.categories.every((key) => typeof key === "string" && /^[a-z_]{2,30}$/.test(key));
  if (body.categories !== undefined && !keysOk) {
    details.push({ field: "categories", message: "categories must be a list of risk category keys" });
  }
}

function validateClauseUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, [...TEXT_FIELDS, "categories", "severity", "uncertain"]);
  checkCommonFields(body, details);
  if (body.uncertain !== undefined && typeof body.uncertain !== "boolean") {
    details.push({ field: "uncertain", message: "uncertain must be true or false" });
  }
  if (details.length > 0) return next(validationError(details));
  next();
}

function validateClauseCreate(req, res, next) {
  const body = req.body || {};
  const allowed = ["text", "page", ...TEXT_FIELDS, "categories", "severity"];
  const details = Object.keys(body)
    .filter((field) => !allowed.includes(field))
    .map((field) => ({ field, message: `${field} is not allowed` }));
  if (!isText(body.text, 3, 5000)) details.push({ field: "text", message: "text must be 3-5000 characters" });
  if (!Number.isInteger(body.page) || body.page < 1 || body.page > 5) {
    details.push({ field: "page", message: "page must be a whole number from 1 to 5" });
  }
  if (body.severity === undefined) details.push({ field: "severity", message: "severity is required" });
  checkCommonFields(body, details);
  if (details.length > 0) return next(validationError(details));
  body.text = body.text.trim();
  next();
}

module.exports = { validateClauseUpdate, validateClauseCreate };
