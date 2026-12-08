const User = require("../models/User");
const ApiError = require("../utils/ApiError");

// Loads the logged-in user on every request, so a role change or a disabled account applies at once.
async function requireAuth(req, res, next) {
  try {
    if (!req.session.userId) {
      return next(new ApiError(401, "UNAUTHENTICATED", "Login required"));
    }

    const user = await User.findById(req.session.userId).populate("specialties", "key");
    if (!user) {
      return next(new ApiError(401, "UNAUTHENTICATED", "Login required"));
    }
    if (!user.isActive) {
      return next(new ApiError(401, "ACCOUNT_DISABLED", "Account disabled"));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requireAuth;
