// Uploads Model B (int8 ONNX + tokenizer + model card) to the Hugging Face model repo (P3-13).
// Usage, from server/: node scripts/push-clause-model.js
// Needs HF_TOKEN (a write token) and CLAUSE_MODEL_ID (user/repo) in server/.env. The token is never printed.
// Uses the Hub HTTP API with fetch: small files go in the commit, large files through Git LFS first.
require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");
const { execFileSync } = require("child_process");

const HUB = "https://huggingface.co";
const token = process.env.HF_TOKEN;
const repo = process.env.CLAUSE_MODEL_ID;
const exportDir = path.join(__dirname, "../../ml/models/clause-risk-onnx");
const FILES = [
  ["config.json", "config.json"],
  ["tokenizer.json", "tokenizer.json"],
  ["tokenizer_config.json", "tokenizer_config.json"],
  ["special_tokens_map.json", "special_tokens_map.json"],
  ["vocab.txt", "vocab.txt"],
  ["onnx/model_quantized.onnx", "onnx/model_quantized.onnx"],
];

// A Hub request; a dropped connection is tried again, up to 4 times.
async function hub(url, options = {}) {
  let res;
  for (let attempt = 1; !res; attempt += 1) {
    try {
      res = await fetch(url, {
        ...options,
        headers: { Authorization: `Bearer ${token}`, ...options.headers },
      });
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((resolve) => setTimeout(resolve, 5000 * attempt));
    }
  }
  if (!res.ok) throw new Error(`${options.method || "GET"} ${url} -> ${res.status} ${await res.text()}`);
  return res;
}

// Every file to upload as { path, bytes }, plus the model card and the thresholds.
function readFiles() {
  const files = FILES.map(([from, to]) => ({ path: to, bytes: fs.readFileSync(path.join(exportDir, from)) }));
  files.push({ path: "README.md", bytes: fs.readFileSync(path.join(__dirname, "../../ml/model-card.md")) });
  files.push({
    path: "thresholds.json",
    bytes: fs.readFileSync(path.join(__dirname, "../ml-models/thresholds.json")),
  });
  return files.map((f) => ({ ...f, oid: crypto.createHash("sha256").update(f.bytes).digest("hex") }));
}

// Asks the Hub which files must go through LFS.
async function uploadModes(files) {
  const body = {
    files: files.map((f) => ({
      path: f.path,
      size: f.bytes.length,
      sample: f.bytes.subarray(0, 512).toString("base64"),
    })),
  };
  const res = await hub(`${HUB}/api/models/${repo}/preupload/main`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const modes = {};
  (await res.json()).files.forEach((f) => (modes[f.path] = f.uploadMode));
  return modes;
}

// Puts one large file in LFS storage: one PUT, or a multipart upload when the Hub asks for parts.
async function uploadLfs(file) {
  const res = await hub(`${HUB}/${repo}.git/info/lfs/objects/batch`, {
    method: "POST",
    headers: { Accept: "application/vnd.git-lfs+json", "Content-Type": "application/vnd.git-lfs+json" },
    body: JSON.stringify({
      operation: "upload",
      transfers: ["basic", "multipart"],
      hash_algo: "sha256",
      objects: [{ oid: file.oid, size: file.bytes.length }],
    }),
  });
  const action = (await res.json()).objects[0].actions?.upload;
  if (!action) return console.log(`${file.path}: already stored`);
  const chunkSize = Number(action.header?.chunk_size);
  if (!chunkSize) {
    const put = await fetch(action.href, { method: "PUT", body: file.bytes });
    if (!put.ok) throw new Error(`LFS PUT ${file.path} -> ${put.status}`);
  } else {
    await uploadParts(file, action, chunkSize);
  }
  console.log(`${file.path}: uploaded (${(file.bytes.length / 1e6).toFixed(1)} MB)`);
}

// Each part goes up with curl: on a slow link (about 90 KB/s here) fetch drops long uploads,
// while curl keeps the connection and retries. Returns the part's ETag.
function putPart(url, bytes) {
  const tmp = path.join(os.tmpdir(), "clause-model-part.bin");
  const headers = path.join(os.tmpdir(), "clause-model-part.headers");
  fs.writeFileSync(tmp, bytes);
  const args = ["-s", "-f", "--retry", "5", "--retry-all-errors", "--retry-delay", "5"];
  args.push("-X", "PUT", "--upload-file", tmp, "-D", headers, "-o", os.devNull, url);
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      execFileSync("curl", args, { stdio: "ignore" });
      return fs
        .readFileSync(headers, "utf8")
        .match(/^etag:\s*(.+)$/im)[1]
        .trim();
    } catch {
      console.log(`  part upload failed, try ${attempt} of 5`); // the signed URL is not printed
    }
  }
  throw new Error("A part could not be uploaded after 5 tries.");
}

async function uploadParts(file, action, chunkSize) {
  const partUrls = Object.keys(action.header)
    .filter((key) => /^\d+$/.test(key))
    .sort();
  const parts = [];
  for (const key of partUrls) {
    const start = (Number(key) - 1) * chunkSize;
    const etag = putPart(action.header[key], file.bytes.subarray(start, start + chunkSize));
    parts.push({ partNumber: Number(key), etag });
    console.log(`  part ${Number(key)} of ${partUrls.length}`);
  }
  await hub(action.href, {
    method: "POST",
    headers: { "Content-Type": "application/vnd.git-lfs+json" },
    body: JSON.stringify({ oid: file.oid, parts }),
  });
}

// One commit with the small files inline and pointers to the LFS files.
async function commit(files, modes) {
  const lines = [{ key: "header", value: { summary: "Model B: clause risk classifier (int8 ONNX)" } }];
  for (const f of files) {
    lines.push(
      modes[f.path] === "lfs"
        ? { key: "lfsFile", value: { path: f.path, algo: "sha256", oid: f.oid, size: f.bytes.length } }
        : { key: "file", value: { path: f.path, encoding: "base64", content: f.bytes.toString("base64") } },
    );
  }
  const res = await hub(`${HUB}/api/models/${repo}/commit/main`, {
    method: "POST",
    headers: { "Content-Type": "application/x-ndjson" },
    body: lines.map((line) => JSON.stringify(line)).join("\n"),
  });
  console.log("commit:", (await res.json()).commitUrl);
}

async function main() {
  if (!token || !repo) throw new Error("Set HF_TOKEN and CLAUSE_MODEL_ID in server/.env first.");
  const files = readFiles();
  const modes = await uploadModes(files);
  console.log("upload modes:", JSON.stringify(modes));
  for (const f of files) if (modes[f.path] === "lfs") await uploadLfs(f);
  await commit(files, modes);
}

main().catch((err) => {
  console.error(err.message, err.cause ? `(${err.cause.code || err.cause.message})` : "");
  process.exit(1);
});
