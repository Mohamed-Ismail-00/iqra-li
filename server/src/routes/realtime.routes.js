const express = require("express");
const realtime = require("../controllers/realtime.controller");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/token", requireAuth, realtime.getToken);

module.exports = router;
