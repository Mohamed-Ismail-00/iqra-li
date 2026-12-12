import { request } from "./client";

export function shareDocument(documentId, email) {
  return request(`/documents/${documentId}/shares`, { method: "POST", body: { email } });
}

export function listDocumentShares(documentId) {
  return request(`/documents/${documentId}/shares?limit=50`);
}

export function listSharedWithMe({ page = 1, limit = 10 } = {}) {
  return request(`/shares/with-me?${new URLSearchParams({ page, limit })}`);
}

// By the owner (stop sharing) or by the viewer (remove from my list)
export function deleteShare(id) {
  return request(`/shares/${id}`, { method: "DELETE" });
}
