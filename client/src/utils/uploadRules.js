// The same limits the server checks (server/src/services/uploadCheck.js), checked early so the
// person hears about a wrong file before anything is uploaded. The server still checks again.
const MB = 1024 * 1024;
const MAX_BYTES = { "image/jpeg": 8 * MB, "image/png": 8 * MB, "application/pdf": 10 * MB };
export const MAX_FILES = 5;

// Returns an error code from copy-guide.md 7, or null when the list can be uploaded.
export function checkFiles(files) {
  for (const file of files) {
    if (!MAX_BYTES[file.type]) return "BAD_FILE";
    if (file.size > MAX_BYTES[file.type]) return "TOO_LARGE";
  }
  if (files.length > MAX_FILES) return "TOO_LARGE";
  const hasPdf = files.some((file) => file.type === "application/pdf");
  if (hasPdf && files.length > 1) return "PDF_ALONE";
  return null;
}
