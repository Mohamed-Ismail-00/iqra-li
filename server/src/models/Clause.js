const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const clauseSchema = new mongoose.Schema(
  {
    document: { type: ObjectId, ref: "Document", required: true },
    order: { type: Number, required: true, min: 1 },
    // The id Gemini uses for this clause (PLAN.en.md 5.5).
    key: { type: String, required: true, match: [/^c\d+$/, "key must look like c4"] },
    text: { type: String, required: true, maxlength: 5000 },
    page: { type: Number, required: true, min: 1 },
    lineStart: { type: Number, default: null },
    lineEnd: { type: Number, default: null },
    plain: { type: String, maxlength: 2000, default: "" },
    whyRisky: { type: String, maxlength: 2000, default: "" },
    whatToDo: { type: String, maxlength: 2000, default: "" },
    // Many-to-many with RiskCategory: one clause can carry several risks.
    categories: [{ type: ObjectId, ref: "RiskCategory" }],
    severity: { type: String, enum: ["high", "medium", "info", "none"], default: "none" },
    modelScores: { type: Map, of: Number, default: {} },
    uncertain: { type: Boolean, default: false },
    source: { type: String, enum: ["ai", "reviewer"], default: "ai" },
    editedBy: { type: ObjectId, ref: "User", default: null },
    editedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

clauseSchema.index({ document: 1, order: 1 });
clauseSchema.index({ document: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("Clause", clauseSchema);
