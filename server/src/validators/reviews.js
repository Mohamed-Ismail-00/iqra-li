const { validationError, isText, checkAllowedFields, readDate } = require("./common");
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

// GET /review-requests?view&status&type&from&to (view and filters are for reviewers, FR-32).
function validateReviewList(req, res, next) {
  const { view = "queue", status, type } = req.query;
  const details = [];
  req.list = readPagination(req.query, 20, ["-createdAt", "createdAt"], details);
  req.filters = {
    view,
    from: readDate(req.query.from, "from", details),
    to: readDate(req.query.to, "to", details),
  };
  if (!["queue", "mine"].includes(view)) {
    details.push({ field: "view", message: "view must be queue or mine" });
  }
  if (status !== undefined) {
    if (["open", "claimed", "done"].includes(status)) req.filters.status = status;
    else details.push({ field: "status", message: "status must be open, claimed or done" });
  }
  if (type !== undefined) {
    if (typeof type === "string" && /^[a-z_]{2,30}$/.test(type)) req.filters.type = type;
    else details.push({ field: "type", message: "type must be a document type key" });
  }
  if (details.length > 0) return next(validationError(details));
  next();
}

// PATCH /review-requests/:id: { status: "claimed" | "done" }
function validateReviewUpdate(req, res, next) {
  const body = req.body || {};
  if (!["claimed", "done"].includes(body.status) || Object.keys(body).length !== 1) {
    return next(validationError([{ field: "status", message: "send only status: claimed or done" }]));
  }
  next();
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
  validateReviewList,
  validateReviewUpdate,
  validateMessageList: reviewList(["createdAt"]),
  validateMessage,
};
