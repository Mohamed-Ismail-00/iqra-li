// Saves a notification and pushes it live. The client writes the text in the reader's language
// from type and params. Phase 7 adds email for some types.
const Notification = require("../models/Notification");
const realtime = require("./realtime");

async function notify(userId, type, params, link) {
  const notification = await Notification.create({ user: userId, type, params, link });
  await realtime.publishToUser(userId, "notification:new", notification.toObject());
  return notification;
}

module.exports = { notify };
