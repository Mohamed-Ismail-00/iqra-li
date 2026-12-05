// Item 2: the session cookie survives between requests (and between function instances).
const express = require("express");

const router = express.Router();

router.post("/login", (req, res, next) => {
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = "spike-user";
    req.session.count = 0;
    res.json({ loggedIn: true });
  });
});

router.get("/", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in", code: "UNAUTHORIZED" });
  }
  req.session.count += 1;
  res.json({ userId: req.session.userId, count: req.session.count });
});

module.exports = router;
