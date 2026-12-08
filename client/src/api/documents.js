import { request } from "./client";

// GET /documents?page=1&limit=10 -> { items, page, limit, total }
export function listDocuments({ page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({ page, limit, sort: "-createdAt" });
  return request(`/documents?${query}`);
}
