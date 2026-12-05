const { RETENTION_DAYS, validationError, isText, checkAllowedFields } = require("./common");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkPassword(password, details) {
  const ok =
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 72 && // bcrypt reads at most 72 bytes
    /[A-Za-z\u0600-\u06FF]/.test(password) && // a Latin or Arabic letter
    /\d/.test(password);
  if (!ok) {
    details.push({
      field: "password",
      message: "password must be 8-72 characters with a letter and a digit",
    });
  }
}

function validateRegister(req, res, next) {
  const { name, email, password, language } = req.body || {};
  const details = [];

  if (!isText(name, 2, 80)) details.push({ field: "name", message: "name must be 2-80 characters" });
  if (typeof email !== "string" || !EMAIL.test(email.trim()) || email.length > 254) {
    details.push({ field: "email", message: "must be a valid email" });
  }
  checkPassword(password, details);
  if (!["ar", "en"].includes(language)) {
    details.push({ field: "language", message: "language must be ar or en" });
  }

  if (details.length > 0) return next(validationError(details));

  // Only these fields go on; a "role" in the body is dropped here.
  req.body = { name: name.trim(), email: email.trim().toLowerCase(), password, language };
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  const details = [];

  if (typeof email !== "string" || email.trim() === "") {
    details.push({ field: "email", message: "email is required" });
  }
  if (typeof password !== "string" || password === "") {
    details.push({ field: "password", message: "password is required" });
  }
  if (details.length > 0) return next(validationError(details));

  req.body = { email: email.trim().toLowerCase(), password };
  next();
}

function validateUpdateMe(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["name", "language", "retentionDays"]);

  if (body.name !== undefined && !isText(body.name, 2, 80)) {
    details.push({ field: "name", message: "name must be 2-80 characters" });
  }
  if (body.language !== undefined && !["ar", "en"].includes(body.language)) {
    details.push({ field: "language", message: "language must be ar or en" });
  }
  if (body.retentionDays !== undefined && !RETENTION_DAYS.includes(body.retentionDays)) {
    details.push({ field: "retentionDays", message: "retentionDays must be 30, 90 or 365" });
  }
  if (details.length > 0) return next(validationError(details));

  if (body.name !== undefined) body.name = body.name.trim();
  next();
}

function validateDeleteMe(req, res, next) {
  const { password } = req.body || {};
  if (typeof password !== "string" || password === "") {
    return next(validationError([{ field: "password", message: "password is required" }]));
  }
  next();
}

module.exports = { validateRegister, validateLogin, validateUpdateMe, validateDeleteMe };
