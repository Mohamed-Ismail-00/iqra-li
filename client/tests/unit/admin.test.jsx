// Group 5 admin screens: dashboard (P6-14), accounts (P6-15), paper and risk types (P6-16).
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";
import homePath from "../../src/utils/homePath";

const admin = { ...demoUser, _id: "a1", name: "Admin", role: "admin" };
const rental = { _id: "t1", key: "rental", nameAr: "إيجار", nameEn: "Rental", isActive: true };
const stats = {
  "GET /stats/overview": [
    200,
    { users: 4, reviewers: 1, documents: 9, documentsDone: 8, documentsFailed: 1, openReviews: 2 },
  ],
  "GET /stats/documents-by-type": [200, { items: [{ ...rental, count: 8 }] }],
  "GET /stats/risk-distribution": [
    200,
    { items: [{ key: "late_fee", nameAr: "غرامة تأخير", nameEn: "Late fee", high: 2, medium: 1, info: 0 }] },
  ],
  "GET /stats/ai-accuracy": [
    200,
    {
      reviewedDocuments: 1,
      clauses: 3,
      corrected: 1,
      correctedRatio: 0.333,
      weekly: [{ weekStart: "2026-12-05", correctedRatio: 0.333 }],
    },
  ],
  "GET /stats/processing-time": [
    200,
    { documents: 8, averageMs: 25000, weekly: [{ weekStart: "2026-12-05", averageMs: 25000 }] },
  ],
};

beforeEach(() => rememberLogin());
afterEach(() => vi.unstubAllGlobals());

describe("admin", () => {
  test("the admin lands on /admin", () => {
    expect(homePath("admin")).toBe("/admin");
  });

  test("the dashboard shows totals, the corrected-clause ratio and the numbers behind each chart", async () => {
    const fetchMock = mockFetch({ "GET /auth/me": [200, admin], ...stats });
    renderApp("/admin?from=2026-12-01");

    // The page arrives through React.lazy with Recharts, so the first look waits longer.
    const heading = await screen.findByRole(
      "heading",
      { level: 2, name: "دقة الذكاء الاصطناعي" },
      { timeout: 8000 },
    );
    expect(heading).toBeTruthy();
    expect(screen.getAllByText("33%")[0].className).toBe("chart-card-figure");
    expect(screen.getByText("ورق اتحلل").nextSibling.textContent).toBe("8");
    const risks = screen.getByRole("region", { name: "البنود حسب نوع الخطر ودرجته" });
    expect(within(risks).getByRole("row", { name: /غرامة تأخير/ }).textContent).toContain("2");
    expect(screen.getByText("25 ثانية في المتوسط لكل ورقة (8 ورقة).")).toBeTruthy();
    const urls = fetchMock.mock.calls.map(([url]) => url).filter((url) => url.includes("/stats/"));
    expect(urls).toHaveLength(5);
    expect(urls.every((url) => url.endsWith("?from=2026-12-01"))).toBe(true);
  });

  test("accounts: changing a role sends it; your own row is locked; turning off asks first", async () => {
    const mona = { ...demoUser, specialties: [], isActive: true, createdAt: "2026-12-01T10:00:00Z" };
    const self = { ...admin, specialties: [], isActive: true, createdAt: "2026-12-01T10:00:00Z" };
    const fetchMock = mockFetch({
      "GET /auth/me": [200, admin],
      "GET /users": [200, { ...emptyList, items: [mona, self], total: 2 }],
      "GET /document-types": [200, { ...emptyList, items: [rental] }],
      "PATCH /users/u1": (options) => [200, { ...mona, ...JSON.parse(options.body) }],
    });
    vi.stubGlobal(
      "confirm",
      vi.fn(() => false),
    );
    renderApp("/admin/users");

    await userEvent.selectOptions(await screen.findByLabelText("الدور: Mona Test"), "reviewer");
    expect(await screen.findByText("اتحفظ.")).toBeTruthy();
    const patch = fetchMock.mock.calls.find(([, options]) => options && options.method === "PATCH");
    expect(JSON.parse(patch[1].body)).toEqual({ role: "reviewer" });
    expect(screen.getByLabelText("الدور: Admin").disabled).toBe(true);

    await userEvent.click(screen.getAllByRole("button", { name: "وقّف الحساب" })[0]);
    expect(window.confirm).toHaveBeenCalled();
    expect(fetchMock.mock.calls.filter(([, options]) => options && options.method === "PATCH")).toHaveLength(
      1,
    );
  });

  test("paper types: the key is checked before sending; a type in use cannot be deleted", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [200, admin],
      "GET /document-types": [200, { ...emptyList, items: [rental] }],
      "POST /document-types": [201, { _id: "t2", key: "insurance", nameAr: "تأمين", nameEn: "Insurance" }],
      "DELETE /document-types/t1": [409, { error: "in use", code: "IN_USE" }],
    });
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    renderApp("/admin/types");

    const form = (await screen.findByRole("heading", { name: "ضيف نوع ورق" })).parentElement;
    await userEvent.type(within(form).getByLabelText("المفتاح بالإنجليزي"), "Insurance");
    await userEvent.type(within(form).getByLabelText("الاسم بالعربي"), "تأمين");
    await userEvent.type(within(form).getByLabelText("الاسم بالإنجليزي"), "Insurance");
    await userEvent.click(within(form).getByRole("button", { name: "ضيف" }));
    expect(within(form).getByText("المفتاح من 2 لـ 30 حرف إنجليزي صغير أو _.")).toBeTruthy();

    await userEvent.clear(within(form).getByLabelText("المفتاح بالإنجليزي"));
    await userEvent.type(within(form).getByLabelText("المفتاح بالإنجليزي"), "insurance");
    await userEvent.click(within(form).getByRole("button", { name: "ضيف" }));
    expect(await within(form).findByText("اتضاف.")).toBeTruthy();
    const post = fetchMock.mock.calls.find(([, options]) => options && options.method === "POST");
    expect(JSON.parse(post[1].body)).toMatchObject({ key: "insurance", nameAr: "تأمين" });

    await userEvent.click(screen.getByRole("button", { name: "امسح" }));
    expect(await screen.findByText(/ده مستخدم في ورق موجود/)).toBeTruthy();
  });
});
