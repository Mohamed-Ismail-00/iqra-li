const express = require("express");
const users = require("../controllers/users.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateUserList, validateUserUpdate } = require("../validators/users");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", validateUserList, users.listUsers);
router.patch("/:id", validateId, validateUserUpdate, users.updateUser);

module.exports = router;
