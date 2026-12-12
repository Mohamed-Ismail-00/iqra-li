// Read-only shares (FR-29, FR-30): the owner shares by email; the owner or the viewer removes it.
const mongoose = require("mongoose");
const Share = require("../models/Share");
const User = require("../models/User");
const Document = require("../models/Document");
const ApiError = require("../utils/ApiError");
const { notify } = require("../services/notifier");
const { listResponse } = require("../utils/pagination");

async function findOwnDocument(req) {
  const doc = await Document.findOne({ _id: req.params.id, owner: req.user._id }).select("title");
  if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");
  return doc;
}

function toShare(share) {
  const viewer = share.viewer;
  return {
    _id: share._id,
    document: share.document,
    viewer: { _id: viewer._id, name: viewer.name, email: viewer.email },
    createdAt: share.createdAt,
  };
}

// POST /documents/:id/shares: only with another active "user" account; twice is a 409 (unique index).
async function createShare(req, res, next) {
  try {
    const doc = await findOwnDocument(req);
    if (req.body.email === req.user.email) {
      throw new ApiError(400, "SHARE_SELF", "Cannot share with yourself");
    }
    const viewer = await User.findOne({ email: req.body.email, role: "user", isActive: true });
    if (!viewer) throw new ApiError(404, "USER_NOT_FOUND", "No user with this email");

    const share = await Share.create({ document: doc._id, owner: req.user._id, viewer: viewer._id });
    await notify(
      viewer._id,
      "document_shared",
      { title: doc.title, name: req.user.name },
      `/documents/${doc._id}`,
    );
    res.status(201).json(toShare({ ...share.toObject(), viewer }));
  } catch (err) {
    next(err);
  }
}

// GET /documents/:id/shares: who the owner shared this document with.
async function listDocumentShares(req, res, next) {
  try {
    const doc = await findOwnDocument(req);
    const filter = { document: doc._id };
    const [items, total] = await Promise.all([
      Share.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate("viewer", "name email")
        .lean(),
      Share.countDocuments(filter),
    ]);
    res.json(listResponse(items.map(toShare), req.list, total));
  } catch (err) {
    next(err);
  }
}

// GET /shares/with-me: documents others shared with me, each with a short summary.
async function listSharedWithMe(req, res, next) {
  try {
    const filter = { viewer: req.user._id };
    const [items, total] = await Promise.all([
      Share.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate("owner", "name")
        .populate({
          path: "document",
          select: "title type status highestSeverity language createdAt",
          populate: { path: "type", select: "key nameAr nameEn" },
        })
        .lean(),
      Share.countDocuments(filter),
    ]);
    const shares = items.map((share) => ({
      _id: share._id,
      owner: { _id: share.owner._id, name: share.owner.name },
      document: share.document,
      createdAt: share.createdAt,
    }));
    res.json(listResponse(shares, req.list, total));
  } catch (err) {
    next(err);
  }
}

// DELETE /shares/:id: by the owner or by the viewer; anyone else gets 404.
async function removeShare(req, res, next) {
  try {
    // Built here from the session user, not from the request, so the operator is trusted.
    const filter = mongoose.trusted({
      _id: req.params.id,
      $or: [{ owner: req.user._id }, { viewer: req.user._id }],
    });
    const share = await Share.findOne(filter);
    if (!share) throw new ApiError(404, "NOT_FOUND", "Share not found");
    await share.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { createShare, listDocumentShares, listSharedWithMe, removeShare };
