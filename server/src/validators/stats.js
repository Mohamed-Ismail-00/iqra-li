const { validationError, readDate } = require("./common");

const DAY_MS = 24 * 60 * 60 * 1000;

// GET /stats/*?from&to, both optional and inclusive -> req.range = { from, to }.
// range.to is the start of the next day, so "to=2026-12-31" counts all of that day.
function validateStatsRange(req, res, next) {
  const details = [];
  const from = readDate(req.query.from, "from", details);
  const to = readDate(req.query.to, "to", details);
  if (from && to && from > to) {
    details.push({ field: "to", message: "to must be the same day as from or later" });
  }
  if (details.length > 0) return next(validationError(details));

  req.range = { from, to: to ? new Date(to.getTime() + DAY_MS) : undefined };
  next();
}

module.exports = { validateStatsRange };
