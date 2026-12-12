// Shared components and the four states of a list screen (P5-09).
import { describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider } from "../../src/context/AuthContext";
import { SettingsProvider } from "../../src/context/SettingsContext";
import Pagination from "../../src/components/ui/Pagination";
import Button from "../../src/components/ui/Button";
import { demoUser, mockFetch, renderApp, rememberLogin } from "../helpers";

function withSettings(children) {
  mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
  return render(
    <AuthProvider>
      <SettingsProvider>{children}</SettingsProvider>
    </AuthProvider>,
  );
}

describe("ui components", () => {
  test("Pagination: previous is off on page 1, next moves to page 2", async () => {
    const onChange = vi.fn();
    withSettings(<Pagination page={1} limit={10} total={25} onChange={onChange} />);

    expect(screen.getByText("صفحة 1 من 3")).toBeTruthy();
    expect(screen.getByRole("button", { name: "الصفحة اللي قبلها" }).disabled).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "الصفحة اللي بعدها" }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  test("Pagination is hidden when everything fits on one page", () => {
    withSettings(<Pagination page={1} limit={10} total={4} onChange={() => {}} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  test("Button while loading keeps its label, is busy and cannot be pressed again", () => {
    render(<Button loading>ادخل</Button>);
    const button = screen.getByRole("button", { name: "ادخل" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.disabled).toBe(true);
  });
});

describe("my papers states", () => {
  test("success: rows with status, type and the severity word", async () => {
    rememberLogin();
    mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents": [
        200,
        {
          items: [
            {
              _id: "d1",
              title: "عقد إيجار الشقة",
              type: { key: "rental" },
              status: "done",
              highestSeverity: "high",
              pageCount: 3,
              createdAt: "2026-12-01T10:00:00Z",
            },
          ],
          page: 1,
          limit: 10,
          total: 1,
        },
      ],
    });
    renderApp("/documents");

    expect(await screen.findByRole("heading", { name: "عقد إيجار الشقة" })).toBeTruthy();
    const row = within(screen.getByRole("listitem")); // the filters above use the same words
    expect(row.getByText("جاهزة")).toBeTruthy();
    expect(row.getByText("إيجار")).toBeTruthy();
    expect(row.getByText("خطير")).toBeTruthy();
  });

  test("error: the message and Try again", async () => {
    rememberLogin();
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents": [500, { code: "SERVER_ERROR" }] });
    renderApp("/documents");

    expect((await screen.findByRole("alert")).textContent).toMatch("حصلت مشكلة عندنا");
    expect(screen.getByRole("button", { name: "حاول تاني" })).toBeTruthy();
  });
});
