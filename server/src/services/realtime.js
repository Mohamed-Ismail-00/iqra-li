// Ably: only the server publishes; browsers subscribe with a token from GET /realtime/token
// (PLAN.en.md 5.4). @ably/pubsub-server is used because new Ably accounts refuse the old package (D-15).
const { createHttpClient } = require("@ably/pubsub-server");
const { ablyApiKey } = require("../config/env");

let client = null;

function ably() {
  if (!client) client = createHttpClient({ key: ablyApiKey });
  return client;
}

// A missed live event is not an error: the page reads the same state from the API on reload.
async function publish(channel, name, data) {
  if (!ablyApiKey) return;
  try {
    await ably().channels.get(channel).publish(name, data);
  } catch (err) {
    console.error(`Ably publish ${name} on ${channel} failed:`, err.message);
  }
}

function publishToUser(userId, name, data) {
  return publish(`user:${userId}`, name, data);
}

// Subscribe only: on the user's own channel and on the given review channels.
function createTokenRequest(userId, reviewRequestIds) {
  const capability = { [`user:${userId}`]: ["subscribe"] };
  for (const id of reviewRequestIds) capability[`review:${id}`] = ["subscribe"];
  return ably().auth.createTokenRequest({ clientId: String(userId), capability });
}

module.exports = { publish, publishToUser, createTokenRequest };
