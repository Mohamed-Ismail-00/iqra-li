const express = require("express");
const documents = require("../controllers/documents.controller");
const questions = require("../controllers/questions.controller");
const shares = require("../controllers/shares.controller");
const reviews = require("../controllers/reviews.controller");
const clauses = require("../controllers/clauses.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const rateLimit = require("../middleware/rateLimit");
const { validateId } = require("../validators/common");
const {
  validateDocumentList,
  validateDocumentUpdate,
  validateDocumentCreate,
  validatePageNumber,
  validateQuestion,
} = require("../validators/documents");
const { validateShareCreate, validateShareList } = require("../validators/shares");
const { validateReviewCreate } = require("../validators/reviews");
const { validateClauseCreate } = require("../validators/clauses");

const router = express.Router();

const questionLimit = rateLimit({ name: "questions", max: 20, windowMinutes: 60, by: "user" });

router.use(requireAuth);

router.post("/", requireRole("user"), validateDocumentCreate, documents.createDocument);

router.get("/", requireRole("user"), validateDocumentList, documents.listDocuments);
router.get("/:id", requireRole("user", "reviewer"), validateId, documents.getDocument);
router.patch("/:id", requireRole("user"), validateId, validateDocumentUpdate, documents.updateDocument);
router.delete("/:id", requireRole("user"), validateId, documents.removeDocument);
router.post("/:id/retry", requireRole("user"), validateId, documents.retryDocument);
router.get(
  "/:id/pages/:n",
  requireRole("user", "reviewer"),
  validateId,
  validatePageNumber,
  documents.getPage,
);
router.post(
  "/:id/questions",
  requireRole("user"),
  validateId,
  questionLimit,
  validateQuestion,
  questions.askQuestion,
);

router.post("/:id/shares", requireRole("user"), validateId, validateShareCreate, shares.createShare);
router.get("/:id/shares", requireRole("user"), validateId, validateShareList, shares.listDocumentShares);
router.post(
  "/:id/review-requests",
  requireRole("user"),
  validateId,
  validateReviewCreate,
  reviews.createReviewRequest,
);
router.post("/:id/clauses", requireRole("reviewer"), validateId, validateClauseCreate, clauses.addClause);

module.exports = router;
