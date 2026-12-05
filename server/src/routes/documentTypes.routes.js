const express = require("express");
const types = require("../controllers/documentTypes.controller");
const optionalAuth = require("../middleware/optionalAuth");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateTypeCreate, validateTypeUpdate } = require("../validators/documentTypes");

const router = express.Router();
const adminOnly = [requireAuth, requireRole("admin")];

router.get("/", optionalAuth, types.listTypes);
router.post("/", adminOnly, validateTypeCreate, types.createType);
router.patch("/:id", adminOnly, validateId, validateTypeUpdate, types.updateType);
router.delete("/:id", adminOnly, validateId, types.deleteType);

module.exports = router;
