// Item 4: Ably token from our route, publish from the server, receive in the browser.
const express = require("express");
const { createHttpClient } = require("@ably/pubsub-server");

const router = express.Router();
let rest = null;

function ably() {
  if (!rest) rest = createHttpClient({ key: process.env.ABLY_API_KEY });
  return rest;
}

async function publish(channel, name, data) {
  if (!process.env.ABLY_API_KEY) return;
  await ably().channels.get(channel).publish(name, data);
}

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in", code: "UNAUTHORIZED" });
  }
  next();
}

// The browser may only subscribe to its own channel.
router.get("/token", requireLogin, async (req, res) => {
  const channel = `spike:${req.session.userId}`;
  const tokenRequest = await ably().auth.createTokenRequest({
    clientId: req.session.userId,
    capability: { [channel]: ["subscribe"] },
  });
  res.json(tokenRequest);
});

router.post("/ping", requireLogin, async (req, res) => {
  const sentAt = Date.now();
  await publish(`spike:${req.session.userId}`, "ping", { sentAt });
  res.json({ sentAt });
});

module.exports = router;
module.exports.publish = publish;
