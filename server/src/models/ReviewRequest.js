const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const reviewRequestSchema = new mongoose.Schema(
  {
    document: { type: ObjectId, ref: "Document", required: true },
    user: { type: ObjectId, ref: "User", required: true },
    reviewer: { type: ObjectId, ref: "User", default: null },
    // Copied from the document, so the queue filters by specialty without reading the document.
    type: { type: ObjectId, ref: "DocumentType", required: true },
    // Only open -> claimed -> done (checked in the controller).
    status: { type: String, enum: ["open", "claimed", "done"], default: "open" },
    note: { type: String, trim: true, maxlength: 500, default: "" },
    claimedAt: { type: Date, default: null },
    doneAt: { type: Date, default: null },
    correctedCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
);

reviewRequestSchema.index({ status: 1, reviewer: 1 });

module.exports = mongoose.model("ReviewRequest", reviewRequestSchema);
