const { RETENTION_DAYS, validationError, isText, checkAllowedFields, escapeRegex } = require("./common");
const ApiError = require("../utils/ApiError");
const { readPagination } = require("../utils/pagination");

const STATUSES = ["queued", "processing", "done", "failed"];
const SEVERITIES = ["high", "medium", "info", "none"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function readDate(value, field, details) {
  if (value === undefined) return undefined;
  if (typeof value === "string" && DATE.test(value) && !Number.isNaN(Date.parse(value))) {
    return new Date(`${value}T00:00:00.000Z`);
  }
  details.push({ field, message: `${field} must be a date like 2026-12-31` });
  return undefined;
}

// GET /documents?page&limit&sort&type&status&severity&from&to&q -> req.list and req.filters
function validateDocumentList(req, res, next) {
  const { type, status, severity, q } = req.query;
  const details = [];
  req.list = readPagination(req.query, 20, ["-createdAt", "createdAt", "title", "-title"], details);
  req.filters = {
    from: readDate(req.query.from, "from", details),
    to: readDate(req.query.to, "to", details),
  };

  if (type !== undefined) {
    if (typeof type === "string" && /^[a-z_]{2,30}$/.test(type)) req.filters.type = type;
    else details.push({ field: "type", message: "type must be a document type key" });
  }
  if (status !== undefined) {
    if (STATUSES.includes(status)) req.filters.status = status;
    else details.push({ field: "status", message: `status must be one of: ${STATUSES.join(", ")}` });
  }
  if (severity !== undefined) {
    if (SEVERITIES.includes(severity)) req.filters.severity = severity;
    else details.push({ field: "severity", message: `severity must be one of: ${SEVERITIES.join(", ")}` });
  }
  if (q !== undefined) {
    if (typeof q === "string" && q.length <= 100) req.filters.q = escapeRegex(q.trim());
    else details.push({ field: "q", message: "q must be at most 100 characters" });
  }

  if (details.length > 0) return next(validationError(details));
  next();
}

// PATCH /documents/:id: title, type (key), retentionDays.
function validateDocumentUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["title", "type", "retentionDays"]);

  if (body.title !== undefined && !isText(body.title, 1, 120)) {
    details.push({ field: "title", message: "title must be 1-120 characters" });
  }
  if (body.type !== undefined && (typeof body.type !== "string" || !/^[a-z_]{2,30}$/.test(body.type))) {
    details.push({ field: "type", message: "type must be a document type key" });
  }
  if (body.retentionDays !== undefined && !RETENTION_DAYS.includes(body.retentionDays)) {
    details.push({ field: "retentionDays", message: "retentionDays must be 30, 90 or 365" });
  }

  if (details.length > 0) return next(validationError(details));
  if (body.title !== undefined) body.title = body.title.trim();
  next();
}

// POST /documents: { title, files: [publicId...], consent, retentionDays? } (P4-04, P4-05).
function validateDocumentCreate(req, res, next) {
  const body = req.body || {};
  // Consent comes first: without it nothing is checked or sent anywhere (P4-04).
  if (body.consent !== true) {
    return next(new ApiError(400, "CONSENT_REQUIRED", "Consent is required"));
  }
  const details = Object.keys(body)
    .filter((field) => !["title", "files", "consent", "retentionDays"].includes(field))
    .map((field) => ({ field, message: `${field} is not allowed` }));

  if (!isText(body.title, 1, 120))
    details.push({ field: "title", message: "title must be 1-120 characters" });
  const filesOk =
    Array.isArray(body.files) &&
    body.files.length >= 1 &&
    body.files.length <= 5 &&
    body.files.every((id) => typeof id === "string" && id.length <= 200) &&
    new Set(body.files).size === body.files.length;
  if (!filesOk) details.push({ field: "files", message: "files must be 1-5 different upload ids" });
  if (body.retentionDays !== undefined && !RETENTION_DAYS.includes(body.retentionDays)) {
    details.push({ field: "retentionDays", message: "retentionDays must be 30, 90 or 365" });
  }

  if (details.length > 0) return next(validationError(details));
  body.title = body.title.trim();
  next();
}

// GET /documents/:id/pages/:n -> req.pageNumber (1 to 5)
function validatePageNumber(req, res, next) {
  const n = Number(req.params.n);
  if (!/^[1-5]$/.test(req.params.n)) {
    return next(validationError([{ field: "n", message: "n must be a page number from 1 to 5" }]));
  }
  req.pageNumber = n;
  next();
}

// POST /documents/:id/questions: { question } (P4-18)
function validateQuestion(req, res, next) {
  const body = req.body || {};
  if (!isText(body.question, 3, 500) || Object.keys(body).length !== 1) {
    return next(validationError([{ field: "question", message: "send only question, 3-500 characters" }]));
  }
  body.question = body.question.trim();
  next();
}

module.exports = {
  validateDocumentList,
  validateDocumentUpdate,
  validateDocumentCreate,
  validatePageNumber,
  validateQuestion,
};
