// Group 4 reviewer screens: queue, claim, clause editor and finishing (P6-11 to P6-13).
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createClient } from "@ably/pubsub-device";
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

const reviewer = { ...demoUser, _id: "r1", name: "Reviewer", role: "reviewer" };
const rental = { key: "rental", nameAr: "إيجار", nameEn: "Rental" };
const queueItem = {
  _id: "rq1",
  document: "d1",
  type: rental,
  status: "open",
  note: "ركّز على الغرامة",
  pageCount: 2,
  createdAt: "2026-12-01T10:00:00.000Z",
};
const clause = {
  _id: "cl1",
  key: "c1",
  order: 1,
  page: 1,
  text: "غرامة 500 جنيه",
  plain: "",
  whyRisky: "",
  whatToDo: "",
  categories: [],
  severity: "info",
  uncertain: false,
  corrected: false,
};
const claimed = { ...queueItem, status: "claimed", documentTitle: "عقد إيجار الشقة", reviewer };
const doc = { _id: "d1", pages: [{ number: 1 }], pageCount: 1, clauses: [clause] };

beforeEach(() => rememberLogin());
afterEach(() => vi.unstubAllGlobals());

describe("reviewer", () => {
  test("the queue shows type, pages and note, never the title; claiming opens the editor", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [200, reviewer],
      "GET /document-types": [200, { ...emptyList, items: [rental] }],
      "GET /review-requests": [200, { ...emptyList, items: [queueItem], total: 1 }],
      "PATCH /review-requests/rq1": [200, claimed],
      "GET /review-requests/rq1": [200, claimed],
      "GET /documents/d1": [200, doc],
      "GET /risk-categories": [200, emptyList],
      "GET /review-requests/rq1/messages": [200, emptyList],
    });
    renderApp("/reviewer");

    expect(await screen.findByText("عدد الصفحات: 2")).toBeTruthy();
    expect(screen.getByText("ركّز على الغرامة")).toBeTruthy();
    expect(screen.queryByText("عقد إيجار الشقة")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "استلم الطلب" }));
    expect(await screen.findByRole("heading", { level: 1, name: "عقد إيجار الشقة" })).toBeTruthy();
    const patch = fetchMock.mock.calls.find(([, options]) => options && options.method === "PATCH");
    expect(JSON.parse(patch[1].body)).toEqual({ status: "claimed" });
  });

  test("saving a clause sends the correction; finishing asks first", async () => {
    const fetchMock = mockFetch({
      "GET /auth/me": [200, reviewer],
      "GET /review-requests/rq1": [200, claimed],
      "GET /documents/d1": [200, doc],
      "GET /risk-categories": [200, emptyList],
      "GET /review-requests/rq1/messages": [200, emptyList],
      "PATCH /clauses/cl1": [200, { ...clause, severity: "high", corrected: true }],
      "PATCH /review-requests/rq1": [200, { ...claimed, status: "done", correctedCount: 1 }],
    });
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    renderApp("/reviewer/requests/rq1");

    await userEvent.click(await screen.findByText("البند 1"));
    await userEvent.selectOptions(
      screen.getByLabelText("درجة الخطورة", { selector: "#edit-c1-severity" }),
      "high",
    );
    await userEvent.click(screen.getByRole("button", { name: "احفظ التصحيح" }));
    expect(await screen.findByText("اتحفظ التصحيح.")).toBeTruthy();
    const saved = fetchMock.mock.calls.find(([url]) => url.includes("/clauses/cl1"));
    expect(JSON.parse(saved[1].body)).toMatchObject({ severity: "high" });

    await userEvent.click(screen.getByRole("button", { name: "خلّص المراجعة" }));
    expect(window.confirm).toHaveBeenCalled();
    expect(await screen.findByText(/البنود المصححة: 1/)).toBeTruthy();
  });

  test("the owner's page reads the request again when a notification for it arrives", async () => {
    let current = { ...queueItem, user: "u1", documentTitle: "عقد إيجار الشقة" };
    mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /review-requests/rq1": () => [200, current],
      "GET /review-requests/rq1/messages": [200, emptyList],
    });
    renderApp("/reviews/rq1");
    expect(await screen.findByText("مستني مراجع")).toBeTruthy();

    const channel = createClient().channels.get();
    const [, onNotification] = channel.subscribe.mock.calls.find(([name]) => name === "notification:new");
    current = { ...current, status: "claimed", reviewer };
    act(() => onNotification({ data: { type: "review_claimed", link: "/reviews/rq1" } }));
    expect(await screen.findByText("مع المراجع")).toBeTruthy();
  });
});
