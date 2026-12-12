// Test helpers: a fake fetch that answers by "METHOD /path", and the app inside a MemoryRouter.
import { vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthContext";
import { SettingsProvider } from "../src/context/SettingsContext";
import { RealtimeProvider } from "../src/context/RealtimeContext";
import Layout from "../src/components/layout/Layout";
import AppRoutes from "../src/routes";

// A browser that logged in before: AuthContext asks the server about the session only then.
export function rememberLogin() {
  localStorage.setItem("signedIn", "1");
}

export const demoUser = {
  _id: "u1",
  name: "Mona Test",
  email: "mona@example.com",
  role: "user",
  language: "ar",
};

export function jsonResponse(status, body) {
  return new Response(body === undefined ? "" : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// handlers: { "GET /auth/me": [200, user] } or a function (options) => [status, body].
export function mockFetch(handlers) {
  const fetchMock = vi.fn(async (url, options = {}) => {
    const method = options.method || "GET";
    const path = url.replace("/api/v1", "").split("?")[0];
    const handler = handlers[`${method} ${path}`];
    if (!handler) return jsonResponse(404, { error: "Not mocked", code: "NOT_FOUND" });
    const [status, body] = typeof handler === "function" ? handler(options) : handler;
    return jsonResponse(status, body);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <SettingsProvider>
          <RealtimeProvider>
            <Layout>
              <AppRoutes />
            </Layout>
          </RealtimeProvider>
        </SettingsProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

export const emptyList = { items: [], page: 1, limit: 10, total: 0 };
