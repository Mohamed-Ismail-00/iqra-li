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

// Reviewer: GET /review-requests?view=queue|mine plus filters; empty filters are left out.
export function listReviewerRequests({ view, page = 1, limit = 10, filters = {} }) {
  const query = new URLSearchParams({ view, page, limit });
  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, value);
  }
  return request(`/review-requests?${query}`);
}

// PATCH /review-requests/:id { status: "claimed" | "done" }
export function updateReviewStatus(id, status) {
  return request(`/review-requests/${id}`, { method: "PATCH", body: { status } });
}

// PATCH /clauses/:id: every change is saved as a correction by the reviewer.
export function updateClause(id, changes) {
  return request(`/clauses/${id}`, { method: "PATCH", body: changes });
}

// POST /documents/:id/clauses: a clause the model missed.
export function addClause(documentId, clause) {
  return request(`/documents/${documentId}/clauses`, { method: "POST", body: clause });
}

// GET /risk-categories: active categories for the editor's checkboxes.
export function listRiskCategories() {
  return request("/risk-categories");
}
