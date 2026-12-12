const { validationError, isText, checkAllowedFields } = require("./common");
const { KEY } = require("./documentTypes");

const SEVERITIES = ["high", "medium", "info"];

function checkCategoryFields(body, details) {
  for (const field of ["nameAr", "nameEn"]) {
    if (body[field] !== undefined && !isText(body[field], 2, 60)) {
      details.push({ field, message: `${field} must be 2-60 characters` });
    }
  }
  for (const field of ["descriptionAr", "descriptionEn"]) {
    if (body[field] !== undefined && !isText(body[field], 0, 500)) {
      details.push({ field, message: `${field} must be at most 500 characters` });
    }
  }
  if (body.defaultSeverity !== undefined && !SEVERITIES.includes(body.defaultSeverity)) {
    details.push({ field: "defaultSeverity", message: "defaultSeverity must be high, medium or info" });
  }
  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    details.push({ field: "isActive", message: "isActive must be true or false" });
  }
}

const EDITABLE = ["nameAr", "nameEn", "descriptionAr", "descriptionEn", "defaultSeverity", "isActive"];

function validateCategoryCreate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["key", ...EDITABLE]);

  if (typeof body.key !== "string" || !KEY.test(body.key)) {
    details.push({ field: "key", message: "key must be 2-30 lowercase letters or _" });
  }
  if (body.nameAr === undefined) details.push({ field: "nameAr", message: "nameAr is required" });
  if (body.nameEn === undefined) details.push({ field: "nameEn", message: "nameEn is required" });
  checkCategoryFields(body, details);

  if (details.length > 0) return next(validationError(details));
  next();
}

function validateCategoryUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, EDITABLE);
  checkCategoryFields(body, details);

  if (details.length > 0) return next(validationError(details));
  next();
}

module.exports = { validateCategoryCreate, validateCategoryUpdate };
