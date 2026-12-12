// Registered last. Every error leaves in one shape: { error, code, details }.
const ApiError = require("../utils/ApiError");

function toApiError(err) {
  if (err instanceof ApiError) return err;

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, "VALIDATION", "Validation failed", details);
  }
  if (err.name === "CastError") return new ApiError(400, "INVALID_ID", "Invalid id");
  if (err.code === 11000) return new ApiError(409, "DUPLICATE", "Already exists");
  if (err.type === "entity.parse.failed") {
    return new ApiError(400, "VALIDATION", "Body is not valid JSON");
  }
  if (err.type === "entity.too.large") return new ApiError(413, "TOO_LARGE", "Body too large");

  return null;
}

function errorHandler(err, req, res, next) {
  const apiError = toApiError(err);

  if (!apiError) {
    console.error(err); // full details stay in the server log only
    return res.status(500).json({ error: "Server error", code: "SERVER_ERROR" });
  }

  const body = { error: apiError.message, code: apiError.code };
  if (apiError.details) body.details = apiError.details;
  res.status(apiError.status).json(body);
}

module.exports = errorHandler;
