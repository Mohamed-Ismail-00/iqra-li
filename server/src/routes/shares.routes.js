const express = require("express");
const shares = require("../controllers/shares.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateShareList } = require("../validators/shares");

const router = express.Router();

router.use(requireAuth, requireRole("user"));

router.get("/with-me", validateShareList, shares.listSharedWithMe);
router.delete("/:id", validateId, shares.removeShare);

module.exports = router;
