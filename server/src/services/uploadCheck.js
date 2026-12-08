// P4-05: before a document is created, every uploaded file is checked on Cloudinary.
// The browser uploaded it directly (D-10), so nothing about it is trusted yet.
const storage = require("./storage");
const ApiError = require("../utils/ApiError");

const MB = 1024 * 1024;
const MAX_BYTES = { jpg: 8 * MB, png: 8 * MB, pdf: 10 * MB }; // 10 MB is the Cloudinary free limit
const MAX_PAGES = 5;
// The first bytes of each allowed type: JPEG FF D8, PNG 89 50 4E 47, PDF "%PDF".
const MAGIC = { jpg: [0xff, 0xd8], png: [0x89, 0x50, 0x4e, 0x47], pdf: [0x25, 0x50, 0x44, 0x46] };

const badFile = (message) => new ApiError(400, "BAD_FILE", message);
const tooLarge = (message) => new ApiError(413, "TOO_LARGE", message);

function startsWith(bytes, magic) {
  return magic.every((byte, i) => bytes[i] === byte);
}

async function checkOneFile(publicId) {
  const info = await storage.getFileInfo(publicId);
  if (!info || !MAX_BYTES[info.format]) throw badFile("File not found, or not a JPEG, PNG or PDF");
  if (info.bytes > MAX_BYTES[info.format]) throw tooLarge("File is over its size limit");

  const head = await storage.fetchFirstBytes(storage.originalUrl(publicId, info.format), 4);
  if (!startsWith(head, MAGIC[info.format])) throw badFile("File content is not a JPEG, PNG or PDF");

  return {
    publicId,
    format: info.format,
    bytes: info.bytes,
    pageCount: info.format === "pdf" ? info.pages : 1,
  };
}

// publicIds in page order. Returns the files shaped like Document.files, or throws 400 / 413.
async function checkUploadedFiles(userId, publicIds) {
  // Only ids in the user's own folder: nobody can analyze someone else's upload.
  const ownId = new RegExp(`^${storage.userFolder(userId)}/[A-Za-z0-9_-]+$`);
  if (!publicIds.every((id) => ownId.test(id))) throw badFile("File is not in your upload folder");

  const files = [];
  for (const publicId of publicIds) files.push(await checkOneFile(publicId));

  if (files.length > 1 && files.some((file) => file.format === "pdf")) {
    throw badFile("Send photos, or one PDF on its own");
  }
  if (files.reduce((sum, file) => sum + file.pageCount, 0) > MAX_PAGES) {
    throw tooLarge(`A document has at most ${MAX_PAGES} pages`);
  }
  return files;
}

module.exports = { checkUploadedFiles };
