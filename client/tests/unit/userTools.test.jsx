// Group 2 and 3 user screens: listen, ask, deadlines, filters, sharing, review and settings
// (P6-04 to P6-10).
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

const clause = {
  key: "c1",
  order: 1,
  page: 1,
  lineStart: null,
  lineEnd: null,
  text: "لو اتأخر المستأجر يدفع 500 جنيه",
  plain: "لو اتأخرت هتدفع 500 جنيه.",
  whyRisky: "مبلغ ثابت.",
  whatToDo: "اطلب مهلة.",
  categories: [],
  severity: "high",
  uncertain: false,
};

const relativeDeadline = {
  _id: "dl1",
  document: "d1",
  documentTitle: "عقد إيجار الشقة",
  title: "الإخطار بعدم التجديد",
  date: null,
  relativeText: "قبل نهاية العقد بشهرين",
  needsConfirmation: true,
  source: "ai",
};

const doc = {
  _id: "d1",
  title: "عقد إيجار الشقة",
  status: "done",
  access: "owner",
  language: "ar",
  summary: "عقد إيجار لمدة سنة.",
  obligations: [],
  deleteAt: "2027-03-01T00:00:00.000Z",
  pages: [{ number: 1, width: 1000, height: 1000, source: "ocr", lines: [] }],
  clauses: [clause],
  deadlines: [relativeDeadline],
  reviewRequest: null,
};

function mockDocument(extra = {}) {
  return mockFetch({
    "GET /auth/me": [200, demoUser],
    "GET /documents/d1": [200, doc],
    "GET /documents/d1/shares": [200, emptyList],
    ...extra,
  });
}

beforeEach(() => rememberLogin());
afterEach(() => vi.unstubAllGlobals());

describe("paper tools", () => {
  test("an answer names its clause, and the button opens that clause's card", async () => {
    mockDocument({
      "POST /documents/d1/questions": [
        200,
        { found: true, answer: "هتدفع 500 جنيه.", clauseId: "x", clauseKey: "c1" },
      ],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("سؤالك"), "لو اتأخرت؟");
    await user.click(screen.getByRole("button", { name: "اسأل عن ورقتك" }));
    expect(await screen.findByText("هتدفع 500 جنيه.")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "ورّيني البند 1" }));
    expect(screen.getByRole("button", { name: "خطير، البند 1" }).getAttribute("aria-expanded")).toBe("true");
  });

  test("no answer in the paper says so", async () => {
    mockDocument({
      "POST /documents/d1/questions": [200, { found: false, answer: null, clauseId: null, clauseKey: null }],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("سؤالك"), "مين المالك؟");
    await user.click(screen.getByRole("button", { name: "اسأل عن ورقتك" }));
    expect(await screen.findByText(/مش لاقي إجابة في ورقتك/)).toBeTruthy();
  });

  test("«اسمع الشرح» without a voice for the language shows a clear message", async () => {
    vi.stubGlobal("speechSynthesis", { getVoices: () => [{ lang: "en-US" }], cancel: () => {} });
    mockDocument();
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "اسمع الشرح" }));
    expect(await screen.findByText(/المتصفح ده مفيهوش صوت عربي/)).toBeTruthy();
  });

  test("a relative deadline is confirmed by giving it a date", async () => {
    const fetchMock = mockDocument({
      "PATCH /deadlines/dl1": [
        200,
        { ...relativeDeadline, date: "2027-01-31T00:00:00.000Z", needsConfirmation: false },
      ],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    expect(await screen.findByText("محتاج تأكيد: قبل نهاية العقد بشهرين")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "أكّد الميعاد" }));
    await user.type(screen.getAllByLabelText("التاريخ")[0], "2027-01-31"); // the edit form comes before "add"
    await user.click(screen.getByRole("button", { name: "أكّد الميعاد" }));

    expect(await screen.findByRole("link", { name: "أضف لتقويمي" })).toBeTruthy();
    const patch = fetchMock.mock.calls.find(([, options]) => options && options.method === "PATCH");
    expect(JSON.parse(patch[1].body)).toEqual({ title: "الإخطار بعدم التجديد", date: "2027-01-31" });
  });

  test("sharing with yourself shows why it is refused", async () => {
    mockDocument({
      "POST /documents/d1/shares": [400, { error: "Cannot share with yourself", code: "SHARE_SELF" }],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("إيميل الشخص"), "mona@example.com");
    await user.click(screen.getByRole("button", { name: "شارك الورقة" }));
    expect(await screen.findByText(/مش محتاج تشارك الورقة مع نفسك/)).toBeTruthy();
  });

  test("a viewer of a share only reads: no question, deadlines, review or share", async () => {
    mockDocument({ "GET /documents/d1": [200, { ...doc, access: "viewer", deadlines: [] }] });
    renderApp("/documents/d1");

    expect(await screen.findByText("الورقة دي متشاركة معاك للقراءة بس.")).toBeTruthy();
    expect(screen.queryByLabelText("سؤالك")).toBeNull();
    expect(screen.queryByRole("heading", { name: "شارك الورقة" })).toBeNull();
  });

  test("requesting a review shows its status and a link to the chat", async () => {
    mockDocument({
      "POST /documents/d1/review-requests": [201, { _id: "r1", status: "open", documentTitle: doc.title }],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "اطلب مراجعة قانونية" }));
    expect(await screen.findByText("اتبعت طلب المراجعة.")).toBeTruthy();
    expect(screen.getByText("مستني مراجع")).toBeTruthy();
    expect(screen.getByRole("link", { name: "افتح المحادثة" }).getAttribute("href")).toBe("/reviews/r1");
  });
});

describe("my papers filters", () => {
  test("a filter goes into the query; no match offers to clear the filters", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents": [200, emptyList],
      "GET /document-types": [200, { items: [{ key: "rental", nameAr: "إيجار", nameEn: "Rental" }] }],
    });
    renderApp("/documents?status=done");
    const user = userEvent.setup();

    expect(await screen.findByText("مفيش ورق بالفلاتر دي.")).toBeTruthy();
    expect(screen.getByLabelText("الحالة").value).toBe("done");
    const lastQuery = () =>
      fetchMock.mock.calls.filter(([url]) => url.startsWith("/api/v1/documents?")).at(-1)[0];
    expect(lastQuery()).toContain("status=done");

    await user.selectOptions(await screen.findByLabelText("النوع"), "rental");
    expect(lastQuery()).toContain("type=rental");

    await user.click(screen.getByRole("button", { name: "امسح الفلاتر" }));
    expect(screen.getByLabelText("الحالة").value).toBe("");
  });
});

describe("settings", () => {
  test("text size and contrast change the page at once", async () => {
    mockFetch({ "GET /auth/me": [200, { ...demoUser, retentionDays: 90 }] });
    renderApp("/settings");
    const user = userEvent.setup();

    const size = await screen.findByRole("group", { name: "حجم الخط" });
    await user.click(within(size).getByLabelText("أكبر"));
    await user.click(within(screen.getByRole("group", { name: "التباين" })).getByLabelText("عالي"));

    expect(document.documentElement.dataset.fontSize).toBe("larger");
    expect(document.documentElement.dataset.contrast).toBe("high");
  });

  test("retention is saved on the account", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [200, { ...demoUser, retentionDays: 90 }],
      "PATCH /auth/me": [200, { ...demoUser, retentionDays: 30 }],
    });
    renderApp("/settings");
    const user = userEvent.setup();

    await user.click(await screen.findByLabelText("30 يوم"));
    await user.click(screen.getAllByRole("button", { name: "احفظ التعديلات" })[0]);

    expect(await screen.findByText("اتحفظت التعديلات.")).toBeTruthy();
    const patch = fetchMock.mock.calls.find(([, options]) => options && options.method === "PATCH");
    expect(JSON.parse(patch[1].body)).toEqual({ retentionDays: 30 });
  });

  test("deleting the account with a wrong password says so and keeps the user", async () => {
    vi.stubGlobal("confirm", () => true);
    mockFetch({
      "GET /auth/me": [200, { ...demoUser, retentionDays: 90 }],
      "DELETE /auth/me": [401, { error: "Invalid", code: "INVALID_CREDENTIALS" }],
    });
    renderApp("/settings");
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText("كلمة السر"), "wrong123");
    await user.click(screen.getByRole("button", { name: "امسح حسابي" }));

    expect(await screen.findByText("الإيميل أو كلمة السر مش مظبوطين.")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "الإعدادات" })).toBeTruthy();
  });
});

describe("header menu", () => {
  test("«القائمة» opens the links and a link closes it", async () => {
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /deadlines": [200, emptyList] });
    renderApp("/settings");
    const user = userEvent.setup();

    const menu = await screen.findByRole("button", { name: "القائمة" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    await user.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");

    await user.click(screen.getByRole("link", { name: "مواعيدي" }));
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });
});
