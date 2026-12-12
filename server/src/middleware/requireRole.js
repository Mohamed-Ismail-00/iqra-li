const ApiError = require("../utils/ApiError");

// Use after requireAuth: requireRole("admin") or requireRole("user", "reviewer").
function requireRole(...roles) {
  return function (req, res, next) {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "FORBIDDEN", "Not allowed for this role"));
    }
    next();
  };
}

module.exports = requireRole;
