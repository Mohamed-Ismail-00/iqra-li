const express = require("express");
const clauses = require("../controllers/clauses.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateClauseUpdate } = require("../validators/clauses");

const router = express.Router();

router.patch(
  "/:id",
  requireAuth,
  requireRole("reviewer"),
  validateId,
  validateClauseUpdate,
  clauses.updateClause,
);

module.exports = router;
