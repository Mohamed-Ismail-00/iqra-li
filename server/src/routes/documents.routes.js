const express = require("express");
const documents = require("../controllers/documents.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const { validateDocumentList, validateDocumentUpdate } = require("../validators/documents");

const router = express.Router();

router.use(requireAuth);

router.get("/", requireRole("user"), validateDocumentList, documents.listDocuments);
router.get("/:id", requireRole("user", "reviewer"), validateId, documents.getDocument);
router.patch("/:id", requireRole("user"), validateId, validateDocumentUpdate, documents.updateDocument);
router.delete("/:id", requireRole("user"), validateId, documents.removeDocument);

module.exports = router;
