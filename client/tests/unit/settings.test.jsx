// Language and theme switches (P5-06): <html lang dir data-theme>, localStorage, and the profile.
import { describe, expect, test } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

describe("settings", () => {
  test("switching to English flips the page to LTR and is saved", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "English" }));

    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(JSON.parse(localStorage.getItem("settings")).language).toBe("en");
    expect(screen.getAllByRole("link", { name: "Log in" }).length).toBeGreaterThan(0);
  });

  test("a logged-in user's language change is saved on the account", async () => {
    rememberLogin();
    const fetchMock = mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents": [200, emptyList],
      "PATCH /auth/me": (options) => [200, { ...demoUser, ...JSON.parse(options.body) }],
    });
    renderApp("/documents");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "English" }));

    await waitFor(() => {
      const patch = fetchMock.mock.calls.find(([, options]) => options && options.method === "PATCH");
      expect(JSON.parse(patch[1].body)).toEqual({ language: "en" });
    });
    expect(await screen.findByRole("heading", { level: 1, name: "My papers" })).toBeTruthy();
  });

  test("the account's language is used after the session is restored", async () => {
    rememberLogin();
    mockFetch({ "GET /auth/me": [200, { ...demoUser, language: "en" }], "GET /documents": [200, emptyList] });
    renderApp("/documents");

    expect(await screen.findByRole("heading", { level: 1, name: "My papers" })).toBeTruthy();
    // <html dir> is written by an effect right after the render.
    await waitFor(() => expect(document.documentElement.dir).toBe("ltr"));
  });

  test("choosing the dark theme sets data-theme", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/");
    const user = userEvent.setup();

    await user.selectOptions(await screen.findByLabelText("الوضع"), "dark");

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(JSON.parse(localStorage.getItem("settings")).theme).toBe("dark");
  });
});
