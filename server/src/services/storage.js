// Cloudinary holds the uploaded images and PDFs. The browser uploads straight to Cloudinary with a
// signature from us (P4-01); pages come back only through our API (P4-03), never as a Cloudinary link.
const cloudinary = require("cloudinary").v2;
const { cloudinary: settings } = require("../config/env");

cloudinary.config({
  cloud_name: settings.cloudName,
  api_key: settings.apiKey,
  api_secret: settings.apiSecret,
  secure: true,
});

const TYPE = "authenticated"; // only signed URLs can read these files
const ALLOWED_FORMATS = "jpg,png,pdf";

function userFolder(userId) {
  return `docs/${userId}`;
}

// POST /uploads/sign: the fields the browser sends with the file. The secret never leaves the server.
function signUpload(userId) {
  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: userFolder(userId),
    type: TYPE,
    allowed_formats: ALLOWED_FORMATS,
  };
  const signature = cloudinary.utils.api_sign_request(params, settings.apiSecret);
  return {
    ...params,
    signature,
    api_key: settings.apiKey,
    uploadUrl: `https://api.cloudinary.com/v1_1/${settings.cloudName}/image/upload`,
  };
}

// Format, size and page count of an uploaded file, or null when it does not exist.
async function getFileInfo(publicId) {
  try {
    const info = await cloudinary.api.resource(publicId, { type: TYPE, resource_type: "image", pages: true });
    return { format: info.format, bytes: info.bytes, pages: info.pages || 1 };
  } catch (err) {
    if (err.error && err.error.http_code === 404) return null;
    throw err;
  }
}

// P4-02: page images are made by Cloudinary transformations, so our server needs no image library.
// Width at most 2000 px; page n of a PDF with pg_n; grayscale for OCR.
function pageImageUrl(publicId, { page = null, grayscale = false } = {}) {
  const transformation = [];
  if (page) transformation.push({ page });
  transformation.push({ width: 2000, crop: "limit" });
  if (grayscale) transformation.push({ effect: "grayscale" });
  return cloudinary.url(publicId, { type: TYPE, sign_url: true, format: "jpg", transformation });
}

// The original bytes (a PDF for its text layer, or the first bytes of any file for its type).
function originalUrl(publicId, format) {
  return cloudinary.url(publicId, { type: TYPE, sign_url: true, format });
}

async function fetchBytes(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error(`Cloudinary answered ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return Buffer.from(await response.arrayBuffer());
}

// Reads only the start of a file: enough to check its magic bytes.
async function fetchFirstBytes(url, count) {
  const response = await fetch(url, { headers: { Range: `bytes=0-${count - 1}` } });
  if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
  const reader = response.body.getReader();
  const { value } = await reader.read();
  await reader.cancel();
  return Buffer.from(value || []).subarray(0, count);
}

async function deleteFiles(publicIds) {
  if (publicIds.length === 0) return;
  await cloudinary.api.delete_resources(publicIds, { type: TYPE, resource_type: "image" });
}

module.exports = {
  userFolder,
  signUpload,
  getFileInfo,
  pageImageUrl,
  originalUrl,
  fetchBytes,
  fetchFirstBytes,
  deleteFiles,
};
