const { validationError, isText, checkAllowedFields } = require("./common");

const KEY = /^[a-z_]{2,30}$/;

function checkTypeFields(body, details) {
  if (body.nameAr !== undefined && !isText(body.nameAr, 2, 60)) {
    details.push({ field: "nameAr", message: "nameAr must be 2-60 characters" });
  }
  if (body.nameEn !== undefined && !isText(body.nameEn, 2, 60)) {
    details.push({ field: "nameEn", message: "nameEn must be 2-60 characters" });
  }
  if (body.promptHints !== undefined && !isText(body.promptHints, 0, 2000)) {
    details.push({ field: "promptHints", message: "promptHints must be at most 2000 characters" });
  }
  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    details.push({ field: "isActive", message: "isActive must be true or false" });
  }
}

function validateTypeCreate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["key", "nameAr", "nameEn", "promptHints", "isActive"]);

  if (typeof body.key !== "string" || !KEY.test(body.key)) {
    details.push({ field: "key", message: "key must be 2-30 lowercase letters or _" });
  }
  if (body.nameAr === undefined) details.push({ field: "nameAr", message: "nameAr is required" });
  if (body.nameEn === undefined) details.push({ field: "nameEn", message: "nameEn is required" });
  checkTypeFields(body, details);

  if (details.length > 0) return next(validationError(details));
  next();
}

// The key is not in the allowed list: it cannot change after creation.
function validateTypeUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["nameAr", "nameEn", "promptHints", "isActive"]);
  checkTypeFields(body, details);

  if (details.length > 0) return next(validationError(details));
  next();
}

module.exports = { KEY, validateTypeCreate, validateTypeUpdate };
