// Cloudinary holds the page images and PDFs. Phase 2 only deletes; uploads come in Phase 4.
const cloudinary = require("cloudinary").v2;
const { cloudinary: settings } = require("../config/env");

cloudinary.config({
  cloud_name: settings.cloudName,
  api_key: settings.apiKey,
  api_secret: settings.apiSecret,
  secure: true,
});

// Files are uploaded with delivery type "authenticated" (P4-01).
async function deleteFiles(publicIds) {
  if (publicIds.length === 0) return;
  await cloudinary.api.delete_resources(publicIds, { type: "authenticated", resource_type: "image" });
}

module.exports = { deleteFiles };
