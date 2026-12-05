// Item 5 locally: the same signed direct upload the browser does, then page 2 of the PDF as a JPG.
// Usage: node --env-file=.env scripts/cloudinary-check.js <file.pdf>
const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;
const { pageUrl } = require("../src/spike/uploads");

async function main() {
  const file = process.argv[2];
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const params = { timestamp: Math.round(Date.now() / 1000), folder: "spike", type: "authenticated", allowed_formats: "jpg,png,pdf" };
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

  const form = new FormData();
  for (const [key, value] of Object.entries({ ...params, signature, api_key: process.env.CLOUDINARY_API_KEY })) {
    form.append(key, String(value));
  }
  form.append("file", new Blob([fs.readFileSync(file)], { type: "application/pdf" }), path.basename(file));
  let started = Date.now();
  const upload = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: form });
  const uploaded = await upload.json();
  const uploadMs = Date.now() - started;
  if (!upload.ok) throw new Error(`upload ${upload.status}: ${uploaded.error && uploaded.error.message}`);

  started = Date.now();
  const page = await fetch(pageUrl(uploaded.public_id, 2));
  const bytes = (await page.arrayBuffer()).byteLength;
  const pageMs = Date.now() - started;

  const unsigned = await fetch(`https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/authenticated/pg_2/${uploaded.public_id}.jpg`);

  await cloudinary.uploader.destroy(uploaded.public_id, { type: "authenticated", invalidate: true });
  console.log(JSON.stringify({
    upload: { status: upload.status, ms: uploadMs, pages: uploaded.pages, format: uploaded.format, type: uploaded.type },
    page2Jpg: { status: page.status, type: page.headers.get("content-type"), bytes, ms: pageMs },
    unsignedUrlBlocked: unsigned.status,
    deleted: true,
  }));
}

main().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
