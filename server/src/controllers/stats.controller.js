// P6-14: numbers for the admin dashboard. Only totals leave the server, never a paper's content
// (copy-guide «privacy.admin»). Every route reads req.range from validators/stats.js.
const mongoose = require("mongoose");
const User = require("../models/User");
const Document = require("../models/Document");
const DocumentType = require("../models/DocumentType");
const RiskCategory = require("../models/RiskCategory");
const Clause = require("../models/Clause");
const ReviewRequest = require("../models/ReviewRequest");

const DAY_MS = 24 * 60 * 60 * 1000;
const SEVERITIES = ["high", "medium", "info"];

// { [field]: { $gte, $lt } } from the checked range, or {} for all time. Built here, so trusted.
function dateFilter(field, range) {
  const limits = {};
  if (range.from) limits.$gte = range.from;
  if (range.to) limits.$lt = range.to;
  return Object.keys(limits).length > 0 ? { [field]: mongoose.trusted(limits) } : {};
}

// The Saturday that starts the date's week (the Egyptian work week), like "2026-12-05".
function weekStart(date) {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const daysSinceSaturday = (day.getUTCDay() + 1) % 7;
  return new Date(day.getTime() - daysSinceSaturday * DAY_MS).toISOString().slice(0, 10);
}

function ratio(part, whole) {
  return whole === 0 ? 0 : Math.round((part / whole) * 1000) / 1000;
}

function names(item) {
  return { key: item.key, nameAr: item.nameAr, nameEn: item.nameEn };
}

// GET /stats/overview: new accounts and papers in the range; reviewers and open reviews as of now.
async function overview(req, res, next) {
  try {
    const created = dateFilter("createdAt", req.range);
    const [users, reviewers, documents, documentsDone, documentsFailed, openReviews] = await Promise.all([
      User.countDocuments({ ...created, role: "user" }),
      User.countDocuments({ role: "reviewer", isActive: true }),
      Document.countDocuments(created),
      Document.countDocuments({ ...created, status: "done" }),
      Document.countDocuments({ ...created, status: "failed" }),
      ReviewRequest.countDocuments({ status: "open" }),
    ]);
    res.json({ users, reviewers, documents, documentsDone, documentsFailed, openReviews });
  } catch (err) {
    next(err);
  }
}

// GET /stats/documents-by-type: analyzed papers per type, every type listed (0 included).
async function documentsByType(req, res, next) {
  try {
    const [types, counts] = await Promise.all([
      DocumentType.find().sort("createdAt").lean(),
      Document.aggregate([
        { $match: { ...dateFilter("createdAt", req.range), status: "done" } },
        { $group: { _id: "$type", count: { $sum: 1 } } },
      ]),
    ]);
    const items = types.map((type) => {
      const found = counts.find((row) => String(row._id) === String(type._id));
      return { ...names(type), count: found ? found.count : 0 };
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

// GET /stats/risk-distribution: clauses per risk category, split by severity.
async function riskDistribution(req, res, next) {
  try {
    const [categories, counts] = await Promise.all([
      RiskCategory.find().sort("createdAt").lean(),
      Clause.aggregate([
        { $match: { ...dateFilter("createdAt", req.range), severity: { $in: SEVERITIES } } },
        { $unwind: "$categories" },
        { $group: { _id: { category: "$categories", severity: "$severity" }, count: { $sum: 1 } } },
      ]),
    ]);
    const items = categories.map((category) => {
      const row = { ...names(category), high: 0, medium: 0, info: 0 };
      counts
        .filter((count) => String(count._id.category) === String(category._id))
        .forEach((count) => (row[count._id.severity] = count.count));
      return row;
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

// Clauses and corrected clauses per week of the review's end. One paper counts once (latest review).
function countByWeek(requests, clauses) {
  const doneAt = {};
  requests.forEach((request) => (doneAt[String(request.document)] = request.doneAt));
  const weeks = {};
  for (const clause of clauses) {
    const week = weekStart(doneAt[String(clause.document)]);
    if (!weeks[week]) weeks[week] = { clauses: 0, corrected: 0 };
    weeks[week].clauses += 1;
    if (clause.editedBy) weeks[week].corrected += 1;
  }
  return weeks;
}

// GET /stats/ai-accuracy: share of clauses a reviewer edited or added, over finished reviews.
// The lower it is, the closer the AI was to the reviewers.
async function aiAccuracy(req, res, next) {
  try {
    const requests = await ReviewRequest.find({ status: "done", ...dateFilter("doneAt", req.range) })
      .sort("doneAt")
      .select("document doneAt")
      .lean();
    const documentIds = requests.map((request) => request.document);
    const clauses = await Clause.find({ document: mongoose.trusted({ $in: documentIds }) })
      .select("document editedBy")
      .lean();

    const weeks = countByWeek(requests, clauses);
    const corrected = clauses.filter((clause) => clause.editedBy).length;
    res.json({
      reviewedDocuments: new Set(documentIds.map(String)).size,
      clauses: clauses.length,
      corrected,
      correctedRatio: ratio(corrected, clauses.length),
      weekly: Object.keys(weeks)
        .sort()
        .map((week) => ({
          weekStart: week,
          correctedRatio: ratio(weeks[week].corrected, weeks[week].clauses),
        })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /stats/processing-time: average analysis time of finished papers, overall and per week.
async function processingTime(req, res, next) {
  try {
    const documents = await Document.find({
      ...dateFilter("createdAt", req.range),
      status: "done",
      processingMs: mongoose.trusted({ $ne: null }),
    })
      .select("processingMs createdAt")
      .lean();

    const weeks = {};
    for (const doc of documents) {
      const week = weekStart(doc.createdAt);
      if (!weeks[week]) weeks[week] = [];
      weeks[week].push(doc.processingMs);
    }
    const average = (list) =>
      list.length === 0 ? 0 : Math.round(list.reduce((a, b) => a + b, 0) / list.length);
    res.json({
      documents: documents.length,
      averageMs: average(documents.map((doc) => doc.processingMs)),
      weekly: Object.keys(weeks)
        .sort()
        .map((week) => ({ weekStart: week, averageMs: average(weeks[week]) })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { overview, documentsByType, riskDistribution, aiAccuracy, processingTime };
