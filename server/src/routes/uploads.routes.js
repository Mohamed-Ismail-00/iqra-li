const express = require("express");
const uploads = require("../controllers/uploads.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const rateLimit = require("../middleware/rateLimit");

const router = express.Router();

const uploadLimit = rateLimit({ name: "uploads", max: 5, windowMinutes: 60, by: "user" });

router.post("/sign", requireAuth, requireRole("user"), uploadLimit, uploads.signUpload);

module.exports = router;
