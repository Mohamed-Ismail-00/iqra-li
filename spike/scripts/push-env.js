// Copies the spike variables from .env into the Vercel project (Production), without printing values.
// The account owner runs it: node scripts/push-env.js
const fs = require("fs");
const { execSync } = require("child_process");

const NAMES = [
  "MONGO_URI",
  "SESSION_SECRET",
  "CRON_SECRET",
  "ABLY_API_KEY",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

function readEnv() {
  const values = {};
  for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values[match[1]] = match[2];
  }
  values.NODE_ENV = "production"; // the deployed spike always runs as production
  return values;
}

const values = readEnv();
for (const name of ["NODE_ENV", ...NAMES]) {
  if (!values[name]) {
    console.log(`skip ${name}: empty in .env`);
    continue;
  }
  execSync(`npx --yes vercel@latest env add ${name} production --force`, {
    input: values[name],
    stdio: ["pipe", "ignore", "inherit"],
  });
  console.log(`added ${name}`);
}
