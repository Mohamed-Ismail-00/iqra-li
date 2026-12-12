const { validationError, isText, checkAllowedFields } = require("./common");
const { readPagination } = require("../utils/pagination");

// POST /documents/:id/review-requests: optional { note }
function validateReviewCreate(req, res, next) {
  const body = req.body || {};
  const details = Object.keys(body).length === 0 ? [] : checkAllowedFields(body, ["note"]);
  if (body.note !== undefined && !isText(body.note, 0, 500)) {
    details.push({ field: "note", message: "note must be at most 500 characters" });
  }
  if (details.length > 0) return next(validationError(details));
  req.body = { note: body.note ? body.note.trim() : "" };
  next();
}

// GET /review-requests and GET .../messages: page, limit and sort.
function reviewList(sorts) {
  return function (req, res, next) {
    const details = [];
    req.list = readPagination(req.query, 20, sorts, details);
    if (details.length > 0) return next(validationError(details));
    next();
  };
}

// POST /review-requests/:id/messages: { text }
function validateMessage(req, res, next) {
  const body = req.body || {};
  if (!isText(body.text, 1, 2000) || Object.keys(body).length !== 1) {
    return next(validationError([{ field: "text", message: "send only text, 1-2000 characters" }]));
  }
  req.body = { text: body.text.trim() };
  next();
}

module.exports = {
  validateReviewCreate,
  validateReviewList: reviewList(["-createdAt", "createdAt"]),
  validateMessageList: reviewList(["createdAt"]),
  validateMessage,
};
