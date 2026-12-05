// Reads page, limit and sort from the query string (PLAN.en.md 5.2: page from 1, limit max 50).
function readPagination(query, defaultLimit, allowedSorts, details) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? defaultLimit : Number(query.limit);
  const sort = query.sort === undefined ? allowedSorts[0] : query.sort;

  if (!Number.isInteger(page) || page < 1) {
    details.push({ field: "page", message: "page must be a whole number from 1" });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    details.push({ field: "limit", message: "limit must be a whole number from 1 to 50" });
  }
  if (!allowedSorts.includes(sort)) {
    details.push({ field: "sort", message: `sort must be one of: ${allowedSorts.join(", ")}` });
  }

  return { page, limit, skip: (page - 1) * limit, sort };
}

// The list shape every list route returns.
function listResponse(items, list, total) {
  return { items, page: list.page, limit: list.limit, total };
}

module.exports = { readPagination, listResponse };
