import { request } from "./client";

export function requestReview(documentId, note) {
  return request(`/documents/${documentId}/review-requests`, { method: "POST", body: { note } });
}

export function listMyReviews({ page = 1, limit = 10 } = {}) {
  return request(`/review-requests?${new URLSearchParams({ page, limit })}`);
}

export function getReview(id) {
  return request(`/review-requests/${id}`);
}

// Oldest first; 50 is the largest page the API gives.
export function listMessages(id) {
  return request(`/review-requests/${id}/messages?limit=50`);
}

export function sendMessage(id, text) {
  return request(`/review-requests/${id}/messages`, { method: "POST", body: { text } });
}
