const DocumentType = require("../models/DocumentType");
const Document = require("../models/Document");
const User = require("../models/User");
const ReviewRequest = require("../models/ReviewRequest");
const ApiError = require("../utils/ApiError");
const { readPagination, listResponse } = require("../utils/pagination");
const { validationError } = require("../validators/common");

// GET /document-types: everyone sees active types; the admin also sees inactive ones and the prompt hints.
async function listTypes(req, res, next) {
  try {
    const details = [];
    const list = readPagination(req.query, 50, ["createdAt"], details);
    if (details.length > 0) throw validationError(details);

    const isAdmin = req.user && req.user.role === "admin";
    const filter = isAdmin ? {} : { isActive: true };
    const fields = isAdmin ? "-__v" : "-__v -promptHints";

    const [items, total] = await Promise.all([
      DocumentType.find(filter).select(fields).sort(list.sort).skip(list.skip).limit(list.limit).lean(),
      DocumentType.countDocuments(filter),
    ]);
    res.json(listResponse(items, list, total));
  } catch (err) {
    next(err);
  }
}

// POST /document-types
async function createType(req, res, next) {
  try {
    const type = await DocumentType.create(req.body);
    res.status(201).json(type);
  } catch (err) {
    next(err);
  }
}

// PATCH /document-types/:id (the key is not editable)
async function updateType(req, res, next) {
  try {
    const type = await DocumentType.findById(req.params.id);
    if (!type) throw new ApiError(404, "NOT_FOUND", "Document type not found");

    Object.assign(type, req.body);
    await type.save();
    res.json(type);
  } catch (err) {
    next(err);
  }
}

// DELETE /document-types/:id: refused while a document, reviewer or review uses it.
async function deleteType(req, res, next) {
  try {
    const type = await DocumentType.findById(req.params.id);
    if (!type) throw new ApiError(404, "NOT_FOUND", "Document type not found");

    const inUse =
      (await Document.exists({ type: type._id })) ||
      (await User.exists({ specialties: type._id })) ||
      (await ReviewRequest.exists({ type: type._id }));
    if (inUse) throw new ApiError(409, "IN_USE", "Type is in use; deactivate it instead");

    await type.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTypes, createType, updateType, deleteType };
