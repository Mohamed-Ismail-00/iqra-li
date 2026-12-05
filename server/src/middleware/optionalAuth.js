const User = require("../models/User");

// For public routes that show more to an admin (types and categories): sets req.user if logged in.
async function optionalAuth(req, res, next) {
  try {
    if (req.session.userId) {
      const user = await User.findById(req.session.userId);
      if (user && user.isActive) req.user = user;
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = optionalAuth;
