const express = require("express");
const deadlines = require("../controllers/deadlines.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const {
  validateDeadlineList,
  validateDeadlineCreate,
  validateDeadlineUpdate,
} = require("../validators/deadlines");

const router = express.Router();

router.use(requireAuth, requireRole("user"));

router.get("/", validateDeadlineList, deadlines.listDeadlines);
router.post("/", validateDeadlineCreate, deadlines.createDeadline);
router.patch("/:id", validateId, validateDeadlineUpdate, deadlines.updateDeadline);
router.delete("/:id", validateId, deadlines.removeDeadline);
router.get("/:id/ics", validateId, deadlines.getDeadlineIcs);

module.exports = router;
