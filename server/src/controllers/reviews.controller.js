// Review requests and their chat (FR-31 to FR-36). The owner asks for a review; a reviewer finds it
// in the queue, claims it, corrects clauses, chats with the owner and finishes it.
const mongoose = require("mongoose");
const ReviewRequest = require("../models/ReviewRequest");
const Message = require("../models/Message");
const Document = require("../models/Document");
const DocumentType = require("../models/DocumentType");
const Clause = require("../models/Clause");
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

// Before claiming, a reviewer sees no content: no title, no owner (FR-32).
function toQueueItem(request) {
  const item = toReviewRequest(request);
  delete item.documentTitle;
  delete item.user;
  return item;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// requireAuth populates specialties with their key, so take the ids.
function specialtyIds(user) {
  return user.specialties.map((type) => String(type._id));
}

// The user: own requests. A reviewer: the queue (open, in their specialties) or the ones they claimed.
async function buildReviewFilter(user, filters) {
  if (user.role === "user") return { user: user._id };

  const filter = {};
  let types = specialtyIds(user);
  if (filters.type) {
    const type = await DocumentType.findOne({ key: filters.type }).select("_id").lean();
    types = types.filter((id) => type && id === String(type._id));
  }
  if (filters.view === "queue") {
    filter.status = "open";
    filter.type = mongoose.trusted({ $in: types });
  } else {
    filter.reviewer = user._id;
    if (filters.status) filter.status = filters.status;
    if (filters.type) filter.type = mongoose.trusted({ $in: types });
  }
  if (filters.from || filters.to) {
    const range = {};
    if (filters.from) range.$gte = filters.from;
    if (filters.to) range.$lt = new Date(filters.to.getTime() + DAY_MS); // "to" is inclusive
    filter.createdAt = mongoose.trusted(range); // built here from checked dates
  }
  return filter;
}

// GET /review-requests
async function listReviewRequests(req, res, next) {
  try {
    const filter = await buildReviewFilter(req.user, req.filters);
    const shape =
      req.filters.view === "queue" && req.user.role === "reviewer" ? toQueueItem : toReviewRequest;
    const [items, total] = await Promise.all([
      ReviewRequest.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate(POPULATE)
        .lean(),
      ReviewRequest.countDocuments(filter),
    ]);
    res.json(listResponse(items.map(shape), req.list, total));
  } catch (err) {
    next(err);
  }
}

// PATCH /review-requests/:id { status: "claimed" }: an open request in the reviewer's specialties.
// The update only matches while the request is still open, so two reviewers cannot both claim it.
async function claimRequest(req) {
  const specialties = specialtyIds(req.user);
  const claimed = await ReviewRequest.findOneAndUpdate(
    { _id: req.params.id, status: "open", type: mongoose.trusted({ $in: specialties }) },
    { status: "claimed", reviewer: req.user._id, claimedAt: new Date() },
  );
  if (!claimed) {
    const exists = await ReviewRequest.exists({
      _id: req.params.id,
      type: mongoose.trusted({ $in: specialties }),
    });
    if (!exists) throw new ApiError(404, "NOT_FOUND", "Review request not found");
    throw new ApiError(409, "INVALID_STATE", "The request is no longer open");
  }
  return claimed;
}

// { status: "done" }: only the assigned reviewer; the corrected clauses are counted (FR-36).
async function finishRequest(req) {
  const request = await ReviewRequest.findOne({ _id: req.params.id, reviewer: req.user._id });
  if (!request) throw new ApiError(404, "NOT_FOUND", "Review request not found");
  if (request.status !== "claimed") throw new ApiError(409, "INVALID_STATE", "The request is not claimed");

  request.correctedCount = await Clause.countDocuments({
    document: request.document,
    editedBy: mongoose.trusted({ $ne: null }),
  });
  request.status = "done";
  request.doneAt = new Date();
  await request.save();
  return request;
}

async function updateReviewRequest(req, res, next) {
  try {
    const changed = req.body.status === "claimed" ? await claimRequest(req) : await finishRequest(req);
    const request = await ReviewRequest.findById(changed._id).populate(POPULATE).lean();
    const type = req.body.status === "claimed" ? "review_claimed" : "review_done";
    await notify(request.user._id, type, { title: request.document.title }, `/reviews/${request._id}`);
    res.json(toReviewRequest(request));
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

module.exports = {
  createReviewRequest,
  listReviewRequests,
  updateReviewRequest,
  getReviewRequest,
  listMessages,
  sendMessage,
};
