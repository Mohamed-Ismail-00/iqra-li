const mongoose = require("mongoose");
const User = require("../models/User");
const DocumentType = require("../models/DocumentType");
const ApiError = require("../utils/ApiError");
const { listResponse } = require("../utils/pagination");
const { validationError } = require("../validators/common");

// GET /users (admin): accounts only, never their documents.
async function listUsers(req, res, next) {
  try {
    const { list, filters } = req;
    const filter = {};
    if (filters.role) filter.role = filters.role;
    if (filters.isActive !== undefined) filter.isActive = filters.isActive;
    if (filters.q) {
      const pattern = new RegExp(filters.q, "i");
      filter.$or = [{ name: pattern }, { email: pattern }];
    }

    const [items, total] = await Promise.all([
      User.find(filter).populate("specialties", "key").sort(list.sort).skip(list.skip).limit(list.limit),
      User.countDocuments(filter),
    ]);
    res.json(listResponse(items, list, total));
  } catch (err) {
    next(err);
  }
}

// Type keys from the request -> ids of active types. An unknown key is a 400.
async function findSpecialtyIds(keys) {
  const types = await DocumentType.find({ key: mongoose.trusted({ $in: keys }), isActive: true }).select(
    "key",
  );
  const unknown = keys.filter((key) => !types.some((type) => type.key === key));
  if (unknown.length > 0) {
    throw validationError([
      { field: "specialties", message: `unknown or inactive types: ${unknown.join(", ")}` },
    ]);
  }
  return types.map((type) => type._id);
}

function removesAnAdmin(user, changes) {
  const isActiveAdmin = user.role === "admin" && user.isActive;
  return isActiveAdmin && ((changes.role && changes.role !== "admin") || changes.isActive === false);
}

// PATCH /users/:id (admin): not on their own account; the platform keeps one active admin.
async function updateUser(req, res, next) {
  try {
    if (req.params.id === String(req.user._id)) {
      throw new ApiError(403, "FORBIDDEN", "Admins cannot change their own account here");
    }
    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, "NOT_FOUND", "User not found");

    if (removesAnAdmin(user, req.body) && (await User.countActiveAdmins()) <= 1) {
      throw new ApiError(409, "LAST_ADMIN", "Last active admin");
    }

    if (req.body.role !== undefined) user.role = req.body.role;
    if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
    if (req.body.specialties !== undefined) user.specialties = await findSpecialtyIds(req.body.specialties);

    await user.save();
    await user.populate("specialties", "key");
    res.json(user);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, updateUser };
