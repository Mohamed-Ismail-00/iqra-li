const { OBJECT_ID, validationError, isText, checkAllowedFields, readDate } = require("./common");
const { readPagination } = require("../utils/pagination");

// GET /deadlines?page&limit&sort&document&from&to&needsConfirmation -> req.list and req.filters
function validateDeadlineList(req, res, next) {
  const { document, needsConfirmation } = req.query;
  const details = [];
  req.list = readPagination(req.query, 20, ["date", "-date", "-createdAt"], details);
  req.filters = {
    from: readDate(req.query.from, "from", details),
    to: readDate(req.query.to, "to", details),
  };

  if (document !== undefined) {
    if (OBJECT_ID.test(document)) req.filters.document = document;
    else details.push({ field: "document", message: "document must be a valid id" });
  }
  if (needsConfirmation !== undefined) {
    if (needsConfirmation === "true" || needsConfirmation === "false") {
      req.filters.needsConfirmation = needsConfirmation === "true";
    } else details.push({ field: "needsConfirmation", message: "needsConfirmation must be true or false" });
  }

  if (details.length > 0) return next(validationError(details));
  next();
}

// POST /deadlines: { document, title, date }
function validateDeadlineCreate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["document", "title", "date"]);
  if (typeof body.document !== "string" || !OBJECT_ID.test(body.document)) {
    details.push({ field: "document", message: "document must be a valid id" });
  }
  if (!isText(body.title, 1, 200))
    details.push({ field: "title", message: "title must be 1-200 characters" });
  if (body.date === undefined) details.push({ field: "date", message: "date is required" });
  const date = readDate(body.date, "date", details);

  if (details.length > 0) return next(validationError(details));
  req.body = { document: body.document, title: body.title.trim(), date };
  next();
}

// PATCH /deadlines/:id: title and/or date
function validateDeadlineUpdate(req, res, next) {
  const body = req.body || {};
  const details = checkAllowedFields(body, ["title", "date"]);
  if (body.title !== undefined && !isText(body.title, 1, 200)) {
    details.push({ field: "title", message: "title must be 1-200 characters" });
  }
  const date = readDate(body.date, "date", details);

  if (details.length > 0) return next(validationError(details));
  req.body = {};
  if (body.title !== undefined) req.body.title = body.title.trim();
  if (date) req.body.date = date;
  next();
}

module.exports = { validateDeadlineList, validateDeadlineCreate, validateDeadlineUpdate };
