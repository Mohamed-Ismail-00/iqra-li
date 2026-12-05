// Item 5: direct signed upload to Cloudinary, then a PDF page delivered as a JPG.
const express = require("express");
const cloudinary = require("cloudinary").v2;

const router = express.Router();
const FOLDER = "spike";

function config() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

// The browser sends these fields with the file straight to Cloudinary.
router.get("/sign", (req, res) => {
  config();
  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: FOLDER,
    type: "authenticated",
    allowed_formats: "jpg,png,pdf",
  };
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);
  res.json({
    ...params,
    signature,
    api_key: process.env.CLOUDINARY_API_KEY,
    uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
  });
});

// Signed delivery URL with the page transformations the analysis needs.
function pageUrl(publicId, page) {
  config();
  return cloudinary.url(publicId, {
    type: "authenticated",
    sign_url: true,
    format: "jpg",
    transformation: [{ page }, { width: 2000, crop: "limit" }, { effect: "grayscale" }],
  });
}

// Expiring download URL (original file only; it takes no transformations).
function expiringUrl(publicId, format) {
  config();
  const expiresAt = Math.round(Date.now() / 1000) + 5 * 60;
  return cloudinary.utils.private_download_url(publicId, format, {
    type: "authenticated",
    expires_at: expiresAt,
  });
}

async function probe(url) {
  const started = Date.now();
  const response = await fetch(url);
  const bytes = (await response.arrayBuffer()).byteLength;
  return { status: response.status, type: response.headers.get("content-type"), bytes, ms: Date.now() - started };
}

// Only ids inside our folder: the server never fetches a URL the user sends.
router.get("/page", async (req, res) => {
  const { publicId, format = "pdf" } = req.query;
  const page = Number(req.query.page) || 1;
  if (!publicId || !publicId.startsWith(`${FOLDER}/`)) {
    return res.status(400).json({ error: "publicId must be in the spike folder", code: "VALIDATION" });
  }
  res.json({
    pageJpg: await probe(pageUrl(publicId, page)),
    expiringOriginal: await probe(expiringUrl(publicId, format)),
  });
});

module.exports = router;
module.exports.pageUrl = pageUrl;
