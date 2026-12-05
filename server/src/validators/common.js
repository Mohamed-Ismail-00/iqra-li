// Small checks shared by the validators. Each validator collects { field, message } items.
const ApiError = require("../utils/ApiError");

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const RETENTION_DAYS = [30, 90, 365];

function validationError(details) {
  return new ApiError(400, "VALIDATION", "Validation failed", details);
}

function isText(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

// For PATCH bodies: only listed fields, and at least one of them.
function checkAllowedFields(body, allowed) {
  const details = Object.keys(body)
    .filter((field) => !allowed.includes(field))
    .map((field) => ({ field, message: `${field} cannot be changed here` }));
  if (Object.keys(body).length === 0) {
    details.push({ field: "body", message: `send at least one of: ${allowed.join(", ")}` });
  }
  return details;
}

// Used inside a RegExp for search, so "a.b" matches only "a.b".
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Every /:id route starts here: a bad id is a 400, never a crash.
function validateId(req, res, next) {
  if (!OBJECT_ID.test(req.params.id)) {
    return next(new ApiError(400, "INVALID_ID", "Invalid id"));
  }
  next();
}

module.exports = {
  OBJECT_ID,
  RETENTION_DAYS,
  validationError,
  isText,
  checkAllowedFields,
  escapeRegex,
  validateId,
};
