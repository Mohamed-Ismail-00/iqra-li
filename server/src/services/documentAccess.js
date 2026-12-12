// How the caller reaches a document: "owner", "viewer" (a share) or "reviewer" (assigned and claimed).
// null means no access, and the route answers 404 so the document's existence is not revealed.
const Share = require("../models/Share");
const ReviewRequest = require("../models/ReviewRequest");

async function findAccess(doc, user) {
  if (user.role === "user") {
    if (doc.owner.equals(user._id)) return "owner";
    if (await Share.exists({ document: doc._id, viewer: user._id })) return "viewer";
  }
  if (user.role === "reviewer") {
    const assigned = await ReviewRequest.exists({ document: doc._id, reviewer: user._id, status: "claimed" });
    if (assigned) return "reviewer";
  }
  return null;
}

module.exports = { findAccess };
