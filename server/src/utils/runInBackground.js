// Runs work after the response is sent. On Vercel, waitUntil keeps the function alive until the
// promise ends (up to maxDuration); locally the Node process simply keeps running it.
const { waitUntil } = require("@vercel/functions");

function runInBackground(promise) {
  const safe = promise.catch((err) => console.error("Background job failed:", err));
  waitUntil(safe);
  return safe;
}

module.exports = runInBackground;
