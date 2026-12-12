import { ApiError, request } from "./client";

// GET /documents?page=1&limit=10 -> { items, page, limit, total }
export function listDocuments({ page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({ page, limit, sort: "-createdAt" });
  return request(`/documents?${query}`);
}

// GET /documents/:id -> the document with pages, clauses and deadlines
export function getDocument(id) {
  return request(`/documents/${id}`);
}

// POST /documents -> 202 and the new document; the analysis runs in the background
export function createDocument({ title, files, consent }) {
  return request("/documents", { method: "POST", body: { title, files, consent } });
}

// POST /documents/:id/retry -> 202, only for a failed analysis
export function retryDocument(id) {
  return request(`/documents/${id}/retry`, { method: "POST" });
}

// The page image comes through our API after the access check (P4-03), never from Cloudinary.
export function pageImageUrl(id, number) {
  return `/api/v1/documents/${id}/pages/${number}`;
}

// POST /uploads/sign -> the signed fields for one direct upload batch (P4-01)
export function signUpload() {
  return request("/uploads/sign", { method: "POST" });
}

// The browser sends the file straight to Cloudinary (D-10), so it is not limited by Vercel's body size.
export async function uploadFile(file, signed) {
  const form = new FormData();
  form.append("file", file);
  for (const name of ["api_key", "timestamp", "signature", "folder", "type", "allowed_formats"]) {
    form.append(name, signed[name]);
  }

  let response;
  try {
    response = await fetch(signed.uploadUrl, { method: "POST", body: form });
  } catch (err) {
    throw new ApiError(0, "NETWORK");
  }
  if (!response.ok) throw new ApiError(response.status, response.status >= 500 ? "SERVER_ERROR" : "BAD_FILE");
  const data = await response.json();
  return data.public_id;
}
