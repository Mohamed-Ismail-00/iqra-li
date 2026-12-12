// Admin calls (P6-14 to P6-16): dashboard numbers, accounts, document types and risk categories.
import { request } from "./client";

// { from: "2026-12-01", to: "" } -> "?from=2026-12-01" (empty values are left out)
function toQuery(params) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== "" && value !== undefined) query.set(name, value);
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

// The five dashboard numbers in one go: overview, documents-by-type, risk-distribution,
// ai-accuracy and processing-time (GET /stats/*).
export async function getDashboard(range) {
  const query = toQuery(range);
  const [overview, types, risks, accuracy, time] = await Promise.all(
    ["overview", "documents-by-type", "risk-distribution", "ai-accuracy", "processing-time"].map((name) =>
      request(`/stats/${name}${query}`),
    ),
  );
  return { overview, types: types.items, risks: risks.items, accuracy, time };
}

// GET /users?page&limit&role&isActive&q
export function listUsers(params) {
  return request(`/users${toQuery({ limit: 20, ...params })}`);
}

// PATCH /users/:id with role, specialties (type keys) or isActive
export function updateUser(id, body) {
  return request(`/users/${id}`, { method: "PATCH", body });
}

// The admin sees active and inactive items. path is "/document-types" or "/risk-categories".
export function listReference(path) {
  return request(`${path}?limit=50`);
}

export function createReference(path, body) {
  return request(path, { method: "POST", body });
}

export function updateReference(path, id, body) {
  return request(`${path}/${id}`, { method: "PATCH", body });
}

export function deleteReference(path, id) {
  return request(`${path}/${id}`, { method: "DELETE" });
}
