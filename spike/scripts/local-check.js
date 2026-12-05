// Local smoke test of items 1, 2, 3 and 7 against an in-memory MongoDB.
// Items 4, 5, 6 (on Vercel), 7 (real cron) and 8 need the cloud accounts and a Vercel preview.
const { MongoMemoryServer } = require("mongodb-memory-server");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];

function record(item, pass, detail) {
  results.push({ item, result: pass ? "pass" : "FAIL", detail });
}

async function main() {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri("spike");
  process.env.SESSION_SECRET = "local-check-only";
  process.env.CRON_SECRET = "local-cron-secret";
  process.env.SPIKE_JOB_SECONDS = "10";

  const app = require("../src/app");
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}`;
  let cookie = "";

  async function call(method, path, headers = {}) {
    const started = Date.now();
    const response = await fetch(base + path, { method, headers: { cookie, ...headers } });
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    return { status: response.status, body: await response.json(), ms: Date.now() - started, setCookie };
  }

  const health = await call("GET", "/api/health");
  record("1 health", health.status === 200 && health.body.db === "up", `${health.ms} ms, cold=${health.body.cold}`);

  const login = await call("POST", "/api/spike/session/login");
  const httpOnly = /HttpOnly/i.test(login.setCookie || "") && /SameSite=Strict/i.test(login.setCookie || "");
  const counts = [];
  for (let i = 0; i < 3; i++) counts.push((await call("GET", "/api/spike/session")).body.count);
  record("2 session", httpOnly && counts.join() === "1,2,3", `HttpOnly+Strict=${httpOnly}, counts=${counts}`);

  const job = await call("POST", "/api/spike/background");
  await sleep(11500);
  const status = await call("GET", `/api/spike/background/${job.body.jobId}`);
  record("3 background", job.status === 202 && job.ms < 500 && status.body.status === "done",
    `202 in ${job.ms} ms, then status=${status.body.status}, step=${status.body.step}`);

  const noSecret = await call("GET", "/api/cron/spike");
  const withSecret = await call("GET", "/api/cron/spike", { authorization: "Bearer local-cron-secret" });
  record("7 cron secret", noSecret.status === 401 && withSecret.status === 200,
    `without=${noSecret.status}, with=${withSecret.status}`);

  const notFound = await call("GET", "/api/nothing");
  record("404 shape", notFound.status === 404 && notFound.body.code === "NOT_FOUND", JSON.stringify(notFound.body));

  console.table(results);
  server.close();
  await require("mongoose").disconnect();
  await mongo.stop();
  process.exit(results.every((row) => row.result === "pass") ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
