const mongoose = require("mongoose");
const ReviewRequest = require("../models/ReviewRequest");
const realtime = require("../services/realtime");

// GET /realtime/token: the browser's Ably authUrl (PLAN.en.md 5.4). Subscribe only, on the user's
// own channel and on review chats where the user is the owner or the assigned reviewer.
async function getToken(req, res, next) {
  try {
    const userId = req.user._id;
    // Built here from the session user, not from the request, so the operator is trusted.
    const filter = mongoose.trusted({ $or: [{ user: userId }, { reviewer: userId, status: "claimed" }] });
    const reviewIds = await ReviewRequest.find(filter).distinct("_id");
    res.json(await realtime.createTokenRequest(userId, reviewIds));
  } catch (err) {
    next(err);
  }
}

module.exports = { getToken };
