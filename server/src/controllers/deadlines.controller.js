// Deadlines (FR-26, FR-27): the owner lists, adds, edits, confirms and deletes; «أضف لتقويمي» is .ics.
const mongoose = require("mongoose");
const Deadline = require("../models/Deadline");
const Document = require("../models/Document");
const ApiError = require("../utils/ApiError");
const { buildIcs } = require("../utils/ics");
const { listResponse } = require("../utils/pagination");

const DAY_MS = 24 * 60 * 60 * 1000;

function buildListFilter(userId, filters) {
  const filter = { user: userId };
  if (filters.document) filter.document = filters.document;
  if (filters.needsConfirmation !== undefined) filter.needsConfirmation = filters.needsConfirmation;
  if (filters.from || filters.to) {
    const range = {};
    if (filters.from) range.$gte = filters.from;
    if (filters.to) range.$lt = new Date(filters.to.getTime() + DAY_MS); // "to" is inclusive
    filter.date = mongoose.trusted(range); // built here from checked dates, not from the request
  }
  return filter;
}

// The contract shape: the document's title travels with each deadline.
function toDeadline(deadline) {
  return {
    _id: deadline._id,
    document: deadline.document._id,
    documentTitle: deadline.document.title,
    clause: deadline.clause,
    title: deadline.title,
    date: deadline.date,
    relativeText: deadline.relativeText,
    needsConfirmation: deadline.needsConfirmation,
    source: deadline.source,
    createdAt: deadline.createdAt,
  };
}

// GET /deadlines: own deadlines only.
async function listDeadlines(req, res, next) {
  try {
    const filter = buildListFilter(req.user._id, req.filters);
    const [items, total] = await Promise.all([
      Deadline.find(filter)
        .sort(req.list.sort)
        .skip(req.list.skip)
        .limit(req.list.limit)
        .populate("document", "title")
        .lean(),
      Deadline.countDocuments(filter),
    ]);
    res.json(listResponse(items.map(toDeadline), req.list, total));
  } catch (err) {
    next(err);
  }
}

async function findOwnDeadline(req) {
  const deadline = await Deadline.findOne({ _id: req.params.id, user: req.user._id });
  if (!deadline) throw new ApiError(404, "NOT_FOUND", "Deadline not found");
  return deadline;
}

async function sendDeadline(res, status, deadline) {
  await deadline.populate("document", "title");
  res.status(status).json(toDeadline(deadline.toObject()));
}

// POST /deadlines: only on one of the user's own documents.
async function createDeadline(req, res, next) {
  try {
    const doc = await Document.exists({ _id: req.body.document, owner: req.user._id });
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");
    const deadline = await Deadline.create({ ...req.body, user: req.user._id, source: "user" });
    await sendDeadline(res, 201, deadline);
  } catch (err) {
    next(err);
  }
}

// PATCH /deadlines/:id: a date confirms a relative deadline; the model resets the reminders.
async function updateDeadline(req, res, next) {
  try {
    const deadline = await findOwnDeadline(req);
    if (req.body.title !== undefined) deadline.title = req.body.title;
    if (req.body.date !== undefined) {
      deadline.date = req.body.date;
      deadline.needsConfirmation = false;
    }
    await deadline.save();
    await sendDeadline(res, 200, deadline);
  } catch (err) {
    next(err);
  }
}

async function removeDeadline(req, res, next) {
  try {
    const deadline = await findOwnDeadline(req);
    await deadline.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// GET /deadlines/:id/ics: an all-day calendar event; a deadline without a date cannot be added.
async function getDeadlineIcs(req, res, next) {
  try {
    const deadline = await findOwnDeadline(req);
    if (!deadline.date) throw new ApiError(409, "INVALID_STATE", "Deadline needs a date");
    await deadline.populate("document", "title");
    const ics = buildIcs({
      id: deadline._id,
      title: deadline.title,
      date: deadline.date,
      description: deadline.document.title,
    });
    res.set("Content-Type", "text/calendar; charset=utf-8");
    res.set("Content-Disposition", 'attachment; filename="deadline.ics"');
    res.send(ics);
  } catch (err) {
    next(err);
  }
}

module.exports = { listDeadlines, createDeadline, updateDeadline, removeDeadline, getDeadlineIcs };
