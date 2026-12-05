// Counts requests in MongoDB, because each serverless instance has its own memory (P2-15).
const RateLimit = require("../models/RateLimit");
const ApiError = require("../utils/ApiError");

// by: "ip" for the caller's address, "user" for the logged-in user.
function rateLimit({ name, max, windowMinutes, by }) {
  const windowMs = windowMinutes * 60 * 1000;

  return async function (req, res, next) {
    try {
      const caller = by === "user" ? req.session.userId : req.ip;
      const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
      const key = `${name}:${caller}:${windowStart}`;

      const counter = await RateLimit.findOneAndUpdate(
        { key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) } },
        { upsert: true, returnDocument: "after" },
      );

      if (counter.count > max) {
        return next(new ApiError(429, "RATE_LIMIT", "Too many requests, try again later"));
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = rateLimit;
