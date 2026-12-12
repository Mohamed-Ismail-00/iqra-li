const express = require("express");
const categories = require("../controllers/riskCategories.controller");
const optionalAuth = require("../middleware/optionalAuth");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateCategoryCreate, validateCategoryUpdate } = require("../validators/riskCategories");

const router = express.Router();
const adminOnly = [requireAuth, requireRole("admin")];

router.get("/", optionalAuth, categories.listCategories);
router.post("/", adminOnly, validateCategoryCreate, categories.createCategory);
router.patch("/:id", adminOnly, validateId, validateCategoryUpdate, categories.updateCategory);
router.delete("/:id", adminOnly, validateId, categories.deleteCategory);

module.exports = router;
