const express = require("express");
const auth = require("../controllers/auth.controller");
const requireAuth = require("../middleware/requireAuth");
const rateLimit = require("../middleware/rateLimit");
const { validateRegister, validateLogin, validateUpdateMe, validateDeleteMe } = require("../validators/auth");

const router = express.Router();

const loginLimit = rateLimit({ name: "login", max: 10, windowMinutes: 15, by: "ip" });

router.post("/register", validateRegister, auth.register);
router.post("/login", loginLimit, validateLogin, auth.login);
router.post("/logout", requireAuth, auth.logout);

router.get("/me", requireAuth, auth.getMe);
router.patch("/me", requireAuth, validateUpdateMe, auth.updateMe);
router.delete("/me", requireAuth, validateDeleteMe, auth.deleteMe);

module.exports = router;
