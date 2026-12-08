// Login, logout, session restore and route guards (P5-04, P5-07, P5-08) with a fake fetch.
import { describe, expect, test } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

describe("auth flow", () => {
  test("a session cookie from before is restored on load", async () => {
    rememberLogin();
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents": [200, emptyList] });
    renderApp("/documents");

    expect(await screen.findByRole("heading", { level: 1, name: "مستنداتي" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "اخرج" })).toBeTruthy();
  });

  test("a first-time guest is not checked with the server (no 401 in the console)", async () => {
    const fetchMock = mockFetch({});
    renderApp("/");

    expect((await screen.findAllByRole("link", { name: "اعمل حساب" })).length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("a guest opening a protected page is sent to the login page", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/documents");

    expect(await screen.findByRole("heading", { level: 1, name: "ادخل حسابك" })).toBeTruthy();
  });

  test("login sends the form, then opens the page that was asked for", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [401, { code: "UNAUTHENTICATED" }],
      "POST /auth/login": [200, demoUser],
      "GET /documents": [200, emptyList],
    });
    renderApp("/documents");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("الإيميل"), "mona@example.com");
    await user.type(screen.getByLabelText("كلمة السر"), "secret123");
    await user.click(screen.getByRole("button", { name: "ادخل" }));

    expect(await screen.findByRole("heading", { level: 1, name: "مستنداتي" })).toBeTruthy();
    const loginCall = fetchMock.mock.calls.find(([url]) => url === "/api/v1/auth/login");
    expect(JSON.parse(loginCall[1].body)).toEqual({ email: "mona@example.com", password: "secret123" });
    expect(await screen.findByText(/لسه ما رفعتش ورق/)).toBeTruthy();
  });

  test("a wrong password shows the server message in an alert", async () => {
    mockFetch({
      "GET /auth/me": [401, { code: "UNAUTHENTICATED" }],
      "POST /auth/login": [401, { code: "INVALID_CREDENTIALS" }],
    });
    renderApp("/login");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("الإيميل"), "mona@example.com");
    await user.type(screen.getByLabelText("كلمة السر"), "wrong-pass1");
    await user.click(screen.getByRole("button", { name: "ادخل" }));

    expect((await screen.findByRole("alert")).textContent).toMatch("الإيميل أو كلمة السر مش مظبوطين");
  });

  test("fields are checked while typing once they were left, and linked to their message", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/register");
    const user = userEvent.setup();

    const email = await screen.findByLabelText("الإيميل");
    await user.type(email, "mona@");
    expect(email.getAttribute("aria-invalid")).toBeNull(); // not yet: still typing the first time
    await user.tab();
    expect(email.getAttribute("aria-invalid")).toBe("true");
    const message = document.getElementById(email.getAttribute("aria-describedby"));
    expect(message.textContent).toMatch("اكتب إيميل كامل");

    await user.type(email, "example.com");
    expect(email.getAttribute("aria-invalid")).toBeNull();
  });

  test("logout ends the session, goes home and shows the guest links", async () => {
    rememberLogin();
    const fetchMock = mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents": [200, emptyList],
      "POST /auth/logout": [200, { ok: true }],
    });
    renderApp("/documents");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "اخرج" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "افهم ورقتك الرسمية قبل ما تمضي عليها" }),
    ).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "التنقل الرئيسي" });
    expect(within(nav).getByRole("link", { name: "ادخل" })).toBeTruthy();
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/v1/auth/logout")).toBe(true);
  });

  test("an expired session during use goes back to login with a message", async () => {
    rememberLogin();
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/documents");

    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "ادخل حسابك" })).toBeTruthy());
    expect(screen.getByRole("alert").textContent).toMatch("الجلسة خلصت");
  });
});
