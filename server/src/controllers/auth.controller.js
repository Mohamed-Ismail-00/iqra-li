const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Document = require("../models/Document");
const Share = require("../models/Share");
const ReviewRequest = require("../models/ReviewRequest");
const Notification = require("../models/Notification");
const deleteDocument = require("../services/deleteDocument");
const ApiError = require("../utils/ApiError");
const { cookieOptions } = require("../config/session");

const BCRYPT_ROUNDS = 12;

// A new session id after login stops session fixation.
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = String(user._id);
      req.session.role = user.role;
      resolve();
    });
  });
}

function endSession(req, res) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) return reject(err);
      // Same options as when the cookie was set, without maxAge.
      res.clearCookie("connect.sid", {
        httpOnly: cookieOptions.httpOnly,
        secure: cookieOptions.secure,
        sameSite: cookieOptions.sameSite,
      });
      resolve();
    });
  });
}

// POST /auth/register: the role is always "user"; the new user is logged in.
async function register(req, res, next) {
  try {
    const { name, email, password, language } = req.body;
    if (await User.exists({ email })) {
      throw new ApiError(409, "EMAIL_TAKEN", "Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ name, email, passwordHash, language });

    await startSession(req, user);
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return next(new ApiError(409, "EMAIL_TAKEN", "Email already registered"));
    next(err);
  }
}

// POST /auth/login: the same answer for a wrong email and a wrong password.
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+passwordHash").populate("specialties", "key");

    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordOk) throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    if (!user.isActive) throw new ApiError(401, "ACCOUNT_DISABLED", "Account disabled");

    await startSession(req, user);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

// POST /auth/logout
async function logout(req, res, next) {
  try {
    await endSession(req, res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me
function getMe(req, res) {
  res.json(req.user);
}

// PATCH /auth/me: name, language, retentionDays (checked by validateUpdateMe).
async function updateMe(req, res, next) {
  try {
    Object.assign(req.user, req.body);
    await req.user.save();
    res.json(req.user);
  } catch (err) {
    next(err);
  }
}

// DELETE /auth/me: the password again, then the account and everything it owns.
async function deleteMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!(await bcrypt.compare(req.body.password, user.passwordHash))) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }
    if (user.role === "admin" && (await User.countActiveAdmins()) <= 1) {
      throw new ApiError(409, "LAST_ADMIN", "Last active admin");
    }

    const documents = await Document.find({ owner: user._id });
    for (const document of documents) {
      await deleteDocument(document);
    }
    await Share.deleteMany({ viewer: user._id });
    // Reviews this reviewer had claimed go back to the queue.
    await ReviewRequest.updateMany(
      { reviewer: user._id, status: "claimed" },
      { reviewer: null, status: "open", claimedAt: null },
    );
    await Notification.deleteMany({ user: user._id });
    await User.deleteOne({ _id: user._id });

    await endSession(req, res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, getMe, updateMe, deleteMe };
