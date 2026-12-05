// Documents without upload (P2-18). Upload and analysis come in Phase 4.
const mongoose = require("mongoose");
const Document = require("../models/Document");
const DocumentType = require("../models/DocumentType");
const Clause = require("../models/Clause");
const Deadline = require("../models/Deadline");
const Share = require("../models/Share");
const ReviewRequest = require("../models/ReviewRequest");
const deleteDocument = require("../services/deleteDocument");
const ApiError = require("../utils/ApiError");
const { listResponse } = require("../utils/pagination");
const { validationError } = require("../validators/common");

const DAY_MS = 24 * 60 * 60 * 1000;
const SUMMARY_FIELDS =
  "title type typeNeedsConfirmation status stage percent errorCode highestSeverity language files retentionDays createdAt deleteAt";

// The list shape of a document. Cloudinary ids (files) never leave the server.
function toSummary(doc) {
  return {
    _id: doc._id,
    title: doc.title,
    type: doc.type,
    typeNeedsConfirmation: doc.typeNeedsConfirmation,
    status: doc.status,
    stage: doc.stage,
    percent: doc.percent,
    errorCode: doc.errorCode,
    highestSeverity: doc.highestSeverity,
    language: doc.language,
    pageCount: doc.files.reduce((sum, file) => sum + file.pageCount, 0),
    retentionDays: doc.retentionDays,
    createdAt: doc.createdAt,
    deleteAt: doc.deleteAt,
  };
}

async function buildListFilter(userId, filters) {
  const filter = { owner: userId };
  if (filters.type) {
    const type = await DocumentType.findOne({ key: filters.type }).select("_id");
    filter.type = type ? type._id : null; // an unknown key simply matches nothing
  }
  if (filters.status) filter.status = filters.status;
  if (filters.severity) filter.highestSeverity = filters.severity;
  if (filters.from || filters.to) {
    const range = {};
    if (filters.from) range.$gte = filters.from;
    if (filters.to) range.$lt = new Date(filters.to.getTime() + DAY_MS); // "to" is inclusive
    filter.createdAt = mongoose.trusted(range); // built here from checked dates, not from the request
  }
  if (filters.q) filter.title = new RegExp(filters.q, "i");
  return filter;
}

// GET /documents: own documents only.
async function listDocuments(req, res, next) {
  try {
    const filter = await buildListFilter(req.user._id, req.filters);
    const { list } = req;

    const [docs, total] = await Promise.all([
      Document.find(filter)
        .select(SUMMARY_FIELDS)
        .populate("type", "key nameAr nameEn")
        .sort(list.sort)
        .skip(list.skip)
        .limit(list.limit)
        .lean(),
      Document.countDocuments(filter),
    ]);
    res.json(listResponse(docs.map(toSummary), list, total));
  } catch (err) {
    next(err);
  }
}

// How the caller reaches this document: owner, viewer (share) or assigned reviewer. Otherwise null.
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

function toPage(page) {
  const { number, width, height, source, confidence, lines } = page;
  return { number, width, height, source, confidence, lines };
}

function toClause(clause) {
  return { ...clause, corrected: Boolean(clause.editedBy) || clause.source === "reviewer" };
}

// GET /documents/:id: someone else's document answers 404, so its existence is not revealed.
async function getDocument(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id).populate("type", "key nameAr nameEn").lean();
    const access = doc ? await findAccess(doc, req.user) : null;
    if (!access) throw new ApiError(404, "NOT_FOUND", "Document not found");

    const [clauses, deadlines, reviewRequest] = await Promise.all([
      Clause.find({ document: doc._id }).populate("categories", "key nameAr nameEn").sort("order").lean(),
      access === "owner" ? Deadline.find({ document: doc._id }).sort("date").lean() : [],
      ReviewRequest.findOne({ document: doc._id }).sort("-createdAt").lean(),
    ]);

    res.json({
      ...toSummary(doc),
      access,
      summary: doc.summary,
      obligations: doc.obligations,
      pages: doc.pages.map(toPage),
      clauses: clauses.map(toClause),
      deadlines: deadlines.map((deadline) => ({ ...deadline, documentTitle: doc.title })),
      reviewRequest,
      processingMs: doc.processingMs,
    });
  } catch (err) {
    next(err);
  }
}

async function findOwnDocument(req) {
  const doc = await Document.findOne({ _id: req.params.id, owner: req.user._id });
  if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");
  return doc;
}

// PATCH /documents/:id: rename, confirm the type, or change retention.
async function updateDocument(req, res, next) {
  try {
    const doc = await findOwnDocument(req);
    const { title, type, retentionDays } = req.body;

    if (title !== undefined) doc.title = title;
    if (type !== undefined) {
      const found = await DocumentType.findOne({ key: type, isActive: true }).select("_id");
      if (!found) throw validationError([{ field: "type", message: "unknown or inactive document type" }]);
      doc.type = found._id;
      doc.typeNeedsConfirmation = false;
    }
    if (retentionDays !== undefined) {
      doc.retentionDays = retentionDays;
      doc.deleteAt = new Date(doc.createdAt.getTime() + retentionDays * DAY_MS);
    }

    await doc.save();
    await doc.populate("type", "key nameAr nameEn");
    res.json(toSummary(doc));
  } catch (err) {
    next(err);
  }
}

// DELETE /documents/:id: the document and everything linked to it.
async function removeDocument(req, res, next) {
  try {
    const doc = await findOwnDocument(req);
    await deleteDocument(doc);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { listDocuments, getDocument, updateDocument, removeDocument };
