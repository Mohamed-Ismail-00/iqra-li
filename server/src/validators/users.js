const { validationError, checkAllowedFields, escapeRegex } = require("./common");
const { readPagination } = require("../utils/pagination");

const ROLES = ["user", "reviewer", "admin"];

// GET /users?page&limit&sort&role&isActive&q -> req.list and req.filters
function validateUserList(req, res, next) {
  const { role, isActive, q } = req.query;
  const details = [];
  req.list = readPagination(req.query, 20, ["-createdAt", "createdAt", "name", "-name"], details);
  req.filters = {};

  if (role !== undefined) {
    if (ROLES.includes(role)) req.filters.role = role;
    else details.push({ field: "role", message: "role must be user, reviewer or admin" });
  }
  if (isActive !== undefined) {
    if (isActive === "true" || isActive === "false") req.filters.isActive = isActive === "true";
    else details.push({ field: "isActive", message: "isActive must be true or false" });
  }
  if (q !== undefined) {
    if (typeof q === "string" && q.length <= 100) req.filters.q = escapeRegex(q.trim());
    else details.push({ field: "q", message: "q must be at most 100 characters" });
  }

  if (details.length > 0) return next(validationError(details));
  next();
}

// PATCH /users/:id: role, specialties (type keys), isActive.
function validateUserUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["role", "specialties", "isActive"]);

  if (body.role !== undefined && !ROLES.includes(body.role)) {
    details.push({ field: "role", message: "role must be user, reviewer or admin" });
  }
  if (
    body.specialties !== undefined &&
    !(Array.isArray(body.specialties) && body.specialties.every((key) => typeof key === "string"))
  ) {
    details.push({ field: "specialties", message: "specialties must be a list of type keys" });
  }
  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    details.push({ field: "isActive", message: "isActive must be true or false" });
  }

  if (details.length > 0) return next(validationError(details));
  next();
}

module.exports = { validateUserList, validateUserUpdate };
