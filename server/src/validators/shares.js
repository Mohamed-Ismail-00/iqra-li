const { validationError } = require("./common");
const { readPagination } = require("../utils/pagination");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /documents/:id/shares: { email }
function validateShareCreate(req, res, next) {
  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 254 || Object.keys(body).length !== 1) {
    return next(validationError([{ field: "email", message: "send only email, a valid address" }]));
  }
  req.body = { email };
  next();
}

// GET lists of shares: page and limit only.
function validateShareList(req, res, next) {
  const details = [];
  req.list = readPagination(req.query, 20, ["-createdAt"], details);
  if (details.length > 0) return next(validationError(details));
  next();
}

module.exports = { validateShareCreate, validateShareList };
