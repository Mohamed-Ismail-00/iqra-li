const { RETENTION_DAYS, validationError, isText, checkAllowedFields, escapeRegex } = require("./common");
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

module.exports = { validateDocumentList, validateDocumentUpdate };
