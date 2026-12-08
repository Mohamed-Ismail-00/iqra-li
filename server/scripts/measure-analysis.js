// P4-19: measures real analyses on a deployed Preview (photos and PDFs of 1, 3 and 5 pages).
// For each set: upload to Cloudinary like the browser does, POST /documents, then poll the document
// every second and record when each stage starts. The document is deleted afterwards.
//
// Usage (from server/): node scripts/measure-analysis.js https://<preview-url>
// Needs in server/.env: VERCEL_BYPASS (Vercel "Protection Bypass for Automation" secret),
// SEED_USER_EMAIL and SEED_PASSWORD (the demo user account on staging). Nothing secret is printed.
const fs = require("fs");
const path = require("path");
// server/.env is read by its path, so the script works from any folder.
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const ROOT = path.join(__dirname, "..", "..");
const SETS = [
  { name: "photo, 1 page", files: ["spike/samples/court07-p1-photo.jpg"] },
  { name: "photo, 3 pages", files: [1, 2, 3].map((n) => `spike/samples/court07-p${n}-photo.jpg`) },
  {
    name: "photo, 5 pages",
    files: [1, 2, 3]
      .map((n) => `spike/samples/court07-p${n}-photo.jpg`)
      .concat(["spike/samples/hsbc-p1-photo.jpg", "spike/samples/hsbc-p2-photo.jpg"]),
  },
  { name: "PDF, 1 page", files: ["dataset/raw/court/elpai_155.pdf"] },
  { name: "PDF, 3 pages", files: ["dataset/raw/court/court_07.pdf"] },
  { name: "PDF, 5 pages", files: ["dataset/raw/bank/bank_05.pdf"] },
];

const baseUrl = (process.argv[2] || "").replace(/\/$/, "");
let cookie = "";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Errors where the connection never opened, so nothing was sent and trying again is safe.
const CONNECT_ERRORS = ["UND_ERR_CONNECT_TIMEOUT", "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"];

async function fetchWithRetry(label, url, options) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetch(url, options);
    } catch (err) {
      const code = err.cause && (err.cause.code || err.cause.message);
      if (attempt >= 4 || !CONNECT_ERRORS.includes(code))
        throw new Error(`${label}: ${err.message} (${code})`);
      await sleep(2000 * attempt);
    }
  }
}

async function api(method, route, body) {
  const headers = { "x-vercel-protection-bypass": process.env.VERCEL_BYPASS || "", cookie };
  if (body) headers["content-type"] = "application/json";
  const started = Date.now();
  const res = await fetchWithRetry(`${method} ${route}`, `${baseUrl}${route}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
  });
  const ms = Date.now() - started;
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const data = res.headers.get("content-type")?.includes("json") ? await res.json() : null;
  if (!res.ok) throw new Error(`${method} ${route} answered ${res.status} ${data && data.code}`);
  return { data, ms };
}

async function upload(signature, file) {
  const form = new FormData();
  for (const key of ["timestamp", "folder", "type", "allowed_formats", "signature", "api_key"]) {
    form.append(key, String(signature[key]));
  }
  form.append("file", new Blob([fs.readFileSync(path.join(ROOT, file))]), path.basename(file));
  const res = await fetchWithRetry(`upload ${file}`, signature.uploadUrl, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(`Cloudinary upload failed: ${data.error && data.error.message}`);
  return data.public_id;
}

// Polls once a second; returns { status, errorCode, totalMs, stages: { ocr: ms, ... }, processingMs }.
async function watch(id, startedAt) {
  const stageStart = {};
  for (;;) {
    const { data } = await api("GET", `/api/v1/documents/${id}`);
    if (data.stage && stageStart[data.stage] === undefined) stageStart[data.stage] = Date.now() - startedAt;
    if (data.status === "done" || data.status === "failed") {
      return {
        status: data.status,
        errorCode: data.errorCode,
        totalMs: Date.now() - startedAt,
        stageStart,
        processingMs: data.processingMs,
      };
    }
    if (Date.now() - startedAt > 330000) throw new Error("No result after 330 s");
    await sleep(1000);
  }
}

async function measure(set, signature) {
  const uploadStart = Date.now();
  const publicIds = [];
  for (const file of set.files) publicIds.push(await upload(signature, file));
  const uploadMs = Date.now() - uploadStart;

  const startedAt = Date.now();
  const { data: doc, ms: createMs } = await api("POST", "/api/v1/documents", {
    title: `P4-19 ${set.name}`,
    files: publicIds,
    consent: true,
  });
  const result = await watch(doc._id, startedAt);
  await api("DELETE", `/api/v1/documents/${doc._id}`); // also deletes the Cloudinary files
  return { set: set.name, uploadMs, createMs, ...result };
}

async function main() {
  if (!baseUrl) throw new Error("Give the Preview URL: node scripts/measure-analysis.js https://...");
  const health = [];
  for (let i = 0; i < 2; i++) health.push((await api("GET", "/api/health")).ms); // first call may be cold
  console.log(`health: first ${health[0]} ms, second ${health[1]} ms`);

  await api("POST", "/api/v1/auth/login", {
    email: process.env.SEED_USER_EMAIL,
    password: process.env.SEED_PASSWORD,
  });
  const { data: signature } = await api("POST", "/api/v1/uploads/sign"); // valid for one hour, used for every set

  const results = [];
  for (const set of SETS) {
    const result = await measure(set, signature);
    console.log(JSON.stringify(result));
    results.push(result);
  }
  fs.writeFileSync(
    path.join(__dirname, "..", "measure-results.json"),
    JSON.stringify({ baseUrl, health, results }, null, 2),
  );
  console.log("Saved server/measure-results.json");
}

main().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
