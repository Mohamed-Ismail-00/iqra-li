// Buttons for each spike item. Every result is written to the log with its timing.
const logBox = document.getElementById("log");
let jobId = null;
let publicId = null;
let fileFormat = "pdf";

function log(label, data) {
  logBox.textContent += `${new Date().toISOString()}  ${label}\n${JSON.stringify(data, null, 2)}\n\n`;
  logBox.scrollTop = logBox.scrollHeight;
}

async function call(method, url, body) {
  const started = performance.now();
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  const ms = Math.round(performance.now() - started);
  log(`${method} ${url} -> ${response.status} in ${ms} ms`, data);
  return data;
}

function on(id, handler) {
  document.getElementById(id).addEventListener("click", () => {
    handler().catch((err) => log(`${id} failed`, { message: err.message }));
  });
}

on("health", () => call("GET", "/api/health"));
on("login", () => call("POST", "/api/spike/session/login"));
on("session", () => call("GET", "/api/spike/session"));

on("job", async () => {
  const data = await call("POST", "/api/spike/background");
  jobId = data.jobId;
});
on("jobStatus", () => call("GET", `/api/spike/background/${jobId}`));

on("connect", async () => {
  const realtime = AblyPubSub.createClient({ authUrl: "/api/spike/realtime/token" });
  const me = await call("GET", "/api/spike/session");
  const channel = realtime.channels.get(`spike:${me.userId}`);
  await channel.subscribe((message) => {
    const extra = message.name === "ping" ? { latencyMs: Date.now() - message.data.sentAt } : {};
    log(`Ably ${message.name}`, { ...message.data, ...extra });
  });
  log("Ably connected", { channel: channel.name });
});
on("ping", () => call("POST", "/api/spike/realtime/ping"));

on("upload", async () => {
  const file = document.getElementById("file").files[0];
  if (!file) return log("upload", { message: "Choose a file first" });
  const sign = await call("GET", "/api/spike/uploads/sign");
  const form = new FormData();
  for (const key of ["api_key", "timestamp", "folder", "type", "allowed_formats", "signature"]) {
    form.append(key, sign[key]);
  }
  form.append("file", file);
  const started = performance.now();
  const response = await fetch(sign.uploadUrl, { method: "POST", body: form });
  const data = await response.json();
  publicId = data.public_id;
  fileFormat = data.format;
  log(`Cloudinary upload -> ${response.status} in ${Math.round(performance.now() - started)} ms`, {
    publicId, format: data.format, pages: data.pages, bytes: data.bytes, error: data.error,
  });
});

function page() {
  return Number(document.getElementById("page").value) || 1;
}
on("probe", () => call("GET", `/api/spike/uploads/page?publicId=${encodeURIComponent(publicId)}&page=${page()}&format=${fileFormat}`));
on("ocr", () => call("POST", "/api/spike/ocr", { publicId, page: page() }));
on("cron", () => call("GET", "/api/cron/spike/hits"));
on("model", () => call("GET", "/api/spike/model"));
