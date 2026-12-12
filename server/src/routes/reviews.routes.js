const express = require("express");
const reviews = require("../controllers/reviews.controller");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const { validateId } = require("../validators/common");
const {
  validateReviewList,
  validateReviewUpdate,
  validateMessageList,
  validateMessage,
} = require("../validators/reviews");

const router = express.Router();

router.use(requireAuth);

router.get("/", requireRole("user", "reviewer"), validateReviewList, reviews.listReviewRequests);
router.get("/:id", requireRole("user", "reviewer"), validateId, reviews.getReviewRequest);
router.patch("/:id", requireRole("reviewer"), validateId, validateReviewUpdate, reviews.updateReviewRequest);
router.get(
  "/:id/messages",
  requireRole("user", "reviewer"),
  validateId,
  validateMessageList,
  reviews.listMessages,
);
router.post(
  "/:id/messages",
  requireRole("user", "reviewer"),
  validateId,
  validateMessage,
  reviews.sendMessage,
);

module.exports = router;
