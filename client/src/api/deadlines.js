import { request } from "./client";

// GET /deadlines -> { items, page, limit, total }; filters: document, from, to, needsConfirmation
export function listDeadlines({ page = 1, limit = 20, filters = {} } = {}) {
  const query = new URLSearchParams({ page, limit, sort: "date" });
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") query.set(name, value);
  }
  return request(`/deadlines?${query}`);
}

export function createDeadline(fields) {
  return request("/deadlines", { method: "POST", body: fields });
}

// { title } and/or { date: "2027-01-31" }; a date also confirms a relative deadline
export function updateDeadline(id, changes) {
  return request(`/deadlines/${id}`, { method: "PATCH", body: changes });
}

export function deleteDeadline(id) {
  return request(`/deadlines/${id}`, { method: "DELETE" });
}

// «أضف لتقويمي»: a normal link downloads the file; the session cookie goes with it.
export function deadlineIcsUrl(id) {
  return `/api/v1/deadlines/${id}/ics`;
}
