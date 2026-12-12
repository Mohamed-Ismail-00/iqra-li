// Document view: summary marks, boxes over clauses, box opens its card, uncertain is grey (P6-02, P6-03).
import { beforeEach, describe, expect, test } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { demoUser, mockFetch, renderApp, rememberLogin } from "../helpers";

const penalty = { key: "penalty_clause", nameAr: "شرط جزائي", nameEn: "Penalty clause" };

const doneDoc = {
  _id: "d1",
  title: "عقد إيجار الشقة",
  status: "done",
  language: "ar",
  summary: "عقد إيجار لمدة سنة.",
  obligations: ["تدفع الإيجار أول كل شهر."],
  deleteAt: "2027-03-01T00:00:00.000Z",
  pages: [
    {
      number: 1,
      width: 1000,
      height: 1000,
      source: "ocr",
      lines: [
        { text: "البند الرابع", box: { x: 100, y: 100, w: 800, h: 50 } },
        { text: "البند الخامس", box: { x: 100, y: 200, w: 800, h: 50 } },
        { text: "البند السادس", box: { x: 100, y: 300, w: 800, h: 50 } },
      ],
    },
  ],
  clauses: [
    {
      key: "c1",
      order: 1,
      page: 1,
      lineStart: 0,
      lineEnd: 0,
      text: "لو اتأخر المستأجر يدفع 500 جنيه",
      plain: "لو اتأخرت هتدفع 500 جنيه.",
      whyRisky: "مبلغ ثابت مهما كان التأخير.",
      whatToDo: "اطلب مهلة أسبوع.",
      categories: [penalty],
      severity: "high",
      uncertain: false,
    },
    {
      key: "c2",
      order: 2,
      page: 1,
      lineStart: 1,
      lineEnd: 1,
      text: "يتجدد العقد",
      plain: "العقد ممكن يتجدد.",
      whyRisky: "",
      whatToDo: "",
      categories: [],
      severity: "medium",
      uncertain: true,
    },
    {
      key: "c3",
      order: 3,
      page: 1,
      lineStart: 2,
      lineEnd: 2,
      text: "عادي",
      categories: [],
      severity: "none",
    },
  ],
  deadlines: [],
};

beforeEach(() => rememberLogin());

describe("document view", () => {
  test("shows the summary with a mark per severity and a box per marked clause", async () => {
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents/d1": [200, doneDoc] });
    renderApp("/documents/d1");

    expect(await screen.findByRole("heading", { level: 1, name: "عقد إيجار الشقة" })).toBeTruthy();
    const counts = screen.getByRole("list", { name: "عدد البنود حسب الخطورة" });
    expect(counts.textContent).toMatch("خطير 1");
    expect(counts.textContent).toMatch("غير مؤكد 1");
    expect(screen.getByRole("button", { name: /^خطير، البند 1:/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^غير مؤكد، البند 2:/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /البند 3/ })).toBeNull(); // no mark, no box
  });

  test("a box opens its card with the three blocks, and the card goes back to its box", async () => {
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents/d1": [200, doneDoc] });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    const box = await screen.findByRole("button", { name: /^خطير، البند 1:/ });
    const toggle = screen.getByRole("button", { name: "خطير، البند 1، شرط جزائي" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    await user.click(box);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("heading", { name: "ليه ده مهم" })).toBeTruthy();
    expect(screen.getByText("اطلب مهلة أسبوع.")).toBeTruthy();
    expect(document.activeElement.id).toBe("card-c1");

    await user.click(screen.getByRole("button", { name: "ورّيني في الورقة" }));
    expect(document.activeElement).toBe(box);
  });

  test("an uncertain clause is grey and says why", async () => {
    mockFetch({ "GET /auth/me": [200, demoUser], "GET /documents/d1": [200, doneDoc] });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: "غير مؤكد، البند 2" }));
    expect(screen.getByText(/الشرح والنموذج مختلفين/)).toBeTruthy();
    expect(document.querySelector("#card-c2").className).toMatch("clause-card-uncertain");
  });

  test("a failed analysis shows its reason with Try again", async () => {
    const failed = { ...doneDoc, status: "failed", errorCode: "OCR_FAILED" };
    mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents/d1": [200, failed],
      "POST /documents/d1/retry": [202, { ...failed, status: "queued", errorCode: null }],
    });
    renderApp("/documents/d1");
    const user = userEvent.setup();

    expect((await screen.findByRole("alert")).textContent).toMatch("ما قدرناش نقرا الصفحات");
    await user.click(screen.getByRole("button", { name: "حاول تاني" }));
    expect(await screen.findByText("ورقتك في الطابور، هنبدأ حالًا")).toBeTruthy();
  });
});
