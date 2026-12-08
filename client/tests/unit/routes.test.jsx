// Route guard by role, and the load error screen with "Try again" (P5-07, P5-10).
import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../../src/context/AuthContext";
import { SettingsProvider } from "../../src/context/SettingsContext";
import ProtectedRoute from "../../src/components/layout/ProtectedRoute";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

describe("routes", () => {
  test("a logged-in user on an admin-only page sees the forbidden message", async () => {
    rememberLogin();
    mockFetch({ "GET /auth/me": [200, demoUser] });
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthProvider>
          <SettingsProvider>
            <Routes>
              <Route
                path="/admin"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <p>admin only</p>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </SettingsProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "الصفحة دي مش لحسابك" })).toBeTruthy();
    expect(screen.queryByText("admin only")).toBeNull();
  });

  test("no connection on load shows the error with Try again, which loads again", async () => {
    rememberLogin();
    let calls = 0;
    mockFetch({
      "GET /auth/me": () => {
        calls += 1;
        return calls === 1 ? [503, undefined] : [200, demoUser];
      },
      "GET /documents": [200, emptyList],
    });
    renderApp("/documents");
    const user = userEvent.setup();

    expect((await screen.findByRole("alert")).textContent).toMatch("حصلت مشكلة عندنا");
    await user.click(screen.getByRole("button", { name: "حاول تاني" }));
    expect(await screen.findByRole("heading", { level: 1, name: "مستنداتي" })).toBeTruthy();
  });

  test("an unknown path shows the not-found page", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/no-such-page");
    expect(await screen.findByRole("heading", { name: "الصفحة دي مش موجودة" })).toBeTruthy();
  });
});
