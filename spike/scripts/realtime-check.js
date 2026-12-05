// Item 4 locally: our token request, server publish, device receive, and the device cannot publish.
const { createHttpClient } = require("@ably/pubsub-server");

async function main() {
  const { createClient } = await import("@ably/pubsub-device");
  const server = createHttpClient({ key: process.env.ABLY_API_KEY });
  const channelName = "spike:spike-user";
  const device = createClient({
    clientId: "spike-user",
    authCallback: (params, callback) => {
      server.auth
        .createTokenRequest({ clientId: "spike-user", capability: { [channelName]: ["subscribe"] } })
        .then((tokenRequest) => callback(null, tokenRequest), (err) => callback(err, null));
    },
  });
  const channel = device.channels.get(channelName);
  const received = new Promise((resolve) => {
    channel.subscribe("ping", (message) => resolve(Date.now() - message.data.sentAt));
  });
  await channel.attach();
  await server.channels.get(channelName).publish("ping", { sentAt: Date.now() });
  const receivedMs = await received;
  let devicePublishBlocked = false;
  try {
    await channel.publish("not-allowed", {});
  } catch {
    devicePublishBlocked = true;
  }
  console.log(JSON.stringify({ receivedMs, devicePublishBlocked }));
  device.close();
}

main().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
