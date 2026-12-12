// Review requests and their chat (FR-31, FR-35). The owner asks for a review and chats with the
// assigned reviewer. The reviewer's queue, claim and finish come with the reviewer screens (P6-11).
const mongoose = require("mongoose");
const ReviewRequest = require("../models/ReviewRequest");
const Message = require("../models/Message");
const Document = require("../models/Document");
const ApiError = require("../utils/ApiError");
const realtime = require("../services/realtime");
const { notify } = require("../services/notifier");
const { listResponse } = require("../utils/pagination");

const POPULATE = [
  { path: "document", select: "title files" },
  { path: "user", select: "name" },
  { path: "reviewer", select: "name" },
  { path: "type", select: "key nameAr nameEn" },
];

// The contract shape; only the owner and the assigned reviewer get here, so the title is included.
function toReviewRequest(request) {
  const doc = request.document;
  return {
    _id: request._id,
    document: doc._id,
    documentTitle: doc.title,
    user: request.user,
    reviewer: request.reviewer,
    type: request.type,
    status: request.status,
    note: request.note,
    pageCount: doc.files.reduce((sum, file) => sum + file.pageCount, 0),
    correctedCount: request.correctedCount,
    claimedAt: request.claimedAt,
    doneAt: request.doneAt,
    createdAt: request.createdAt,
  };
}

// The owner, or the reviewer who claimed it. Anyone else gets 404.
async function findOwnRequest(req) {
  const request = await ReviewRequest.findById(req.params.id).populate(POPULATE).lean();
  const me = req.user._id;
  const allowed =
    request && (request.user._id.equals(me) || (request.reviewer && request.reviewer._id.equals(me)));
  if (!allowed) throw new ApiError(404, "NOT_FOUND", "Review request not found");
  return request;
}

// POST /documents/:id/review-requests: an analyzed document, one open or claimed request at a time.
async function createReviewRequest(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.id, owner: req.user._id }).select("status type");
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");
    if (doc.status !== "done" || !doc.type)
      throw new ApiError(409, "INVALID_STATE", "Document analysis is not done");
    // Operators built here, not taken from the request, so they are trusted (sanitizeFilter).
    const active = await ReviewRequest.exists({
      document: doc._id,
      status: mongoose.trusted({ $in: ["open", "claimed"] }),
    });
    if (active) throw new ApiError(409, "REVIEW_EXISTS", "A review request already exists");

    const created = await ReviewRequest.create({
      document: doc._id,
      user: req.user._id,
      type: doc.type,
      note: req.body.note,
    });
    const request = await ReviewRequest.findById(created._id).populate(POPULATE).lean();
    res.status(201).json(toReviewRequest(request));
  } catch (err) {
    next(err);
  }
}

// GET /review-requests: the user's own requests, newest first.
async function listReviewRequests(req, res, next) {
  try {
    const filter = { user: req.user._id };
    const [items, total] = await Promise.all([
      ReviewRequest.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate(POPULATE)
        .lean(),
      ReviewRequest.countDocuments(filter),
    ]);
    res.json(listResponse(items.map(toReviewRequest), req.list, total));
  } catch (err) {
    next(err);
  }
}

async function getReviewRequest(req, res, next) {
  try {
    res.json(toReviewRequest(await findOwnRequest(req)));
  } catch (err) {
    next(err);
  }
}

function toMessage(message) {
  const sender = message.sender;
  return { ...message, sender: { _id: sender._id, name: sender.name, role: sender.role } };
}

// GET /review-requests/:id/messages: oldest first; the other side's messages become read.
async function listMessages(req, res, next) {
  try {
    const request = await findOwnRequest(req);
    const filter = { reviewRequest: request._id };
    const [items, total] = await Promise.all([
      Message.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate("sender", "name role")
        .lean(),
      Message.countDocuments(filter),
    ]);
    await Message.updateMany(
      { reviewRequest: request._id, sender: mongoose.trusted({ $ne: req.user._id }), readAt: null },
      { readAt: new Date() },
    );
    res.json(listResponse(items.map(toMessage), req.list, total));
  } catch (err) {
    next(err);
  }
}

// POST /review-requests/:id/messages: validated and saved, then published to the review channel.
// Only while the request is claimed: before that there is nobody to talk to, after it the chat is closed.
async function sendMessage(req, res, next) {
  try {
    const request = await findOwnRequest(req);
    if (request.status !== "claimed") throw new ApiError(409, "INVALID_STATE", "The chat is not open");

    const saved = await Message.create({
      reviewRequest: request._id,
      sender: req.user._id,
      text: req.body.text,
    });
    const message = toMessage({ ...saved.toObject(), sender: req.user });
    await realtime.publish(`review:${request._id}`, "review:message", message);

    const isOwner = request.user._id.equals(req.user._id);
    const other = isOwner ? request.reviewer._id : request.user._id;
    const link = isOwner ? `/reviewer/requests/${request._id}` : `/reviews/${request._id}`;
    await notify(other, "review_message", { title: request.document.title }, link);
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
}

module.exports = { createReviewRequest, listReviewRequests, getReviewRequest, listMessages, sendMessage };
