const RiskCategory = require("../models/RiskCategory");
const Clause = require("../models/Clause");
const ApiError = require("../utils/ApiError");
const { readPagination, listResponse } = require("../utils/pagination");
const { validationError } = require("../validators/common");

// GET /risk-categories: everyone sees active categories; the admin also sees inactive ones.
async function listCategories(req, res, next) {
  try {
    const details = [];
    const list = readPagination(req.query, 50, ["createdAt"], details);
    if (details.length > 0) throw validationError(details);

    const isAdmin = req.user && req.user.role === "admin";
    const filter = isAdmin ? {} : { isActive: true };

    const [items, total] = await Promise.all([
      RiskCategory.find(filter).select("-__v").sort(list.sort).skip(list.skip).limit(list.limit).lean(),
      RiskCategory.countDocuments(filter),
    ]);
    res.json(listResponse(items, list, total));
  } catch (err) {
    next(err);
  }
}

// POST /risk-categories
async function createCategory(req, res, next) {
  try {
    const category = await RiskCategory.create(req.body);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

// PATCH /risk-categories/:id (the key is not editable)
async function updateCategory(req, res, next) {
  try {
    const category = await RiskCategory.findById(req.params.id);
    if (!category) throw new ApiError(404, "NOT_FOUND", "Risk category not found");

    Object.assign(category, req.body);
    await category.save();
    res.json(category);
  } catch (err) {
    next(err);
  }
}

// DELETE /risk-categories/:id: refused while a clause uses it.
async function deleteCategory(req, res, next) {
  try {
    const category = await RiskCategory.findById(req.params.id);
    if (!category) throw new ApiError(404, "NOT_FOUND", "Risk category not found");

    if (await Clause.exists({ categories: category._id })) {
      throw new ApiError(409, "IN_USE", "Category is in use; deactivate it instead");
    }

    await category.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
