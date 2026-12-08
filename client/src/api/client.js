// One fetch helper for the whole app (P5-03). Same origin, so the session cookie goes with every
// request. Every error becomes an ApiError with the server's code, shown as t("errors.<code>").
export class ApiError extends Error {
  constructor(status, code, details) {
    super(code);
    this.status = status;
    this.code = code;
    this.details = details || [];
  }
}

// AuthContext registers what to do when the session has ended (clear the user; ProtectedRoute
// then sends the person to the login page).
let onUnauthenticated = () => {};

export function setUnauthenticatedHandler(handler) {
  onUnauthenticated = handler;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch (err) {
    return null; // an empty or non-JSON body
  }
}

export async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    throw new ApiError(0, "NETWORK"); // no connection, or the request was blocked
  }

  const data = await readJson(response);
  if (!response.ok) {
    const code = (data && data.code) || (response.status >= 500 ? "SERVER_ERROR" : "UNKNOWN");
    if (code === "UNAUTHENTICATED") onUnauthenticated();
    throw new ApiError(response.status, code, data && data.details);
  }
  return data;
}
