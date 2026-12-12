// The assigned reviewer corrects clauses or adds a missed one (FR-34). Every change records who and
// when (editedBy, editedAt), and that is what the AI accuracy metric counts as a correction.
const mongoose = require("mongoose");
const Clause = require("../models/Clause");
const Document = require("../models/Document");
const ReviewRequest = require("../models/ReviewRequest");
const RiskCategory = require("../models/RiskCategory");
const ApiError = require("../utils/ApiError");
const { validationError } = require("../validators/common");
const { highestSeverity } = require("../services/analysis/saveResults");

const POPULATE = { path: "categories", select: "key nameAr nameEn" };

// Only while the reviewer holds a claimed request on this document; otherwise 404.
async function checkReviewer(documentId, user) {
  const assigned = await ReviewRequest.exists({
    document: documentId,
    reviewer: user._id,
    status: "claimed",
  });
  if (!assigned) throw new ApiError(404, "NOT_FOUND", "Not found");
}

async function categoryIds(keys) {
  // Keys were checked by the validator; the operator is built here, so it is trusted (sanitizeFilter).
  const filter = { key: mongoose.trusted({ $in: keys }), isActive: true };
  const found = await RiskCategory.find(filter).select("_id").lean();
  if (found.length !== keys.length) {
    throw validationError([{ field: "categories", message: "unknown or inactive risk category" }]);
  }
  return found.map((category) => category._id);
}

// The document's badge follows its clauses after every correction.
async function updateDocumentSeverity(documentId) {
  const clauses = await Clause.find({ document: documentId }).select("severity uncertain").lean();
  await Document.updateOne({ _id: documentId }, { highestSeverity: highestSeverity(clauses) });
}

// PATCH /clauses/:id
async function updateClause(req, res, next) {
  try {
    const clause = await Clause.findById(req.params.id);
    if (!clause) throw new ApiError(404, "NOT_FOUND", "Clause not found");
    await checkReviewer(clause.document, req.user);

    const { categories, ...fields } = req.body;
    clause.set(fields);
    if (categories !== undefined) clause.categories = await categoryIds(categories);
    clause.editedBy = req.user._id;
    clause.editedAt = new Date();
    await clause.save();
    await updateDocumentSeverity(clause.document);

    const saved = await Clause.findById(clause._id).populate(POPULATE).lean();
    res.json({ ...saved, corrected: true });
  } catch (err) {
    next(err);
  }
}

// POST /documents/:id/clauses: a clause the model missed, placed after the last one.
async function addClause(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id).select("pages");
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");
    await checkReviewer(doc._id, req.user);
    if (req.body.page > doc.pages.length) {
      throw validationError([{ field: "page", message: "the document has no such page" }]);
    }

    const last = await Clause.findOne({ document: doc._id }).sort("-order").select("order").lean();
    const order = last ? last.order + 1 : 1;
    const { categories = [], ...fields } = req.body;
    const created = await Clause.create({
      ...fields,
      document: doc._id,
      order,
      key: `c${1000 + order}`, // AI keys are c1..c99, so this never clashes
      categories: await categoryIds(categories),
      source: "reviewer",
      editedBy: req.user._id,
      editedAt: new Date(),
    });
    await updateDocumentSeverity(doc._id);

    const saved = await Clause.findById(created._id).populate(POPULATE).lean();
    res.status(201).json({ ...saved, corrected: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { updateClause, addClause };
