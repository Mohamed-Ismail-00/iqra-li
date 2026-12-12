// Upload: early checks, consent, direct upload, POST /documents, then live progress (P6-01).
import { beforeEach, describe, expect, test, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createClient } from "@ably/pubsub-device";
import { demoUser, mockFetch, renderApp, rememberLogin } from "../helpers";

const CLOUDINARY = "https://api.cloudinary.com/v1_1/demo/image/upload";
const signed = {
  timestamp: 1,
  folder: "docs/u1",
  type: "authenticated",
  allowed_formats: "jpg,png,pdf",
  signature: "sig",
  api_key: "key",
  uploadUrl: CLOUDINARY,
};
const queuedDoc = { _id: "d1", title: "عقد إيجار الشقة", status: "queued", stage: null, percent: 0 };

function fileInput(container) {
  return container.querySelector('input[accept="image/jpeg,image/png,application/pdf"]');
}

beforeEach(() => {
  rememberLogin();
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("upload", () => {
  test("a file that is not a photo or a PDF is refused before uploading", async () => {
    const fetchMock = mockFetch({ "GET /auth/me": [200, demoUser] });
    const { container } = renderApp("/upload");
    const user = userEvent.setup({ applyAccept: false });
    await screen.findByRole("heading", { level: 1, name: "ارفع ورقتك" });

    await user.upload(fileInput(container), new File(["x"], "notes.txt", { type: "text/plain" }));

    expect(screen.getByRole("alert").textContent).toMatch("الملف ده مش صورة ولا PDF");
    expect(fetchMock).toHaveBeenCalledTimes(1); // only GET /auth/me
  });

  test("without consent nothing is uploaded", async () => {
    const fetchMock = mockFetch({ "GET /auth/me": [200, demoUser] });
    const { container } = renderApp("/upload");
    const user = userEvent.setup();
    await screen.findByRole("heading", { level: 1, name: "ارفع ورقتك" });

    await user.upload(fileInput(container), new File(["x"], "page1.png", { type: "image/png" }));
    await user.type(screen.getByLabelText("اسم الورقة"), "عقد إيجار الشقة");
    await user.click(screen.getByRole("button", { name: "ابدأ التحليل" }));

    expect(screen.getByRole("alert").textContent).toMatch("لازم توافق");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("uploads to Cloudinary, creates the paper and shows live progress", async () => {
    let created;
    mockFetch({
      "GET /auth/me": [200, demoUser],
      "POST /uploads/sign": [200, signed],
      [`POST ${CLOUDINARY}`]: [200, { public_id: "docs/u1/abc" }],
      "POST /documents": (options) => {
        created = JSON.parse(options.body);
        return [202, queuedDoc];
      },
      "GET /documents/d1": [200, queuedDoc],
    });
    const { container } = renderApp("/upload");
    const user = userEvent.setup();
    await screen.findByRole("heading", { level: 1, name: "ارفع ورقتك" });

    await user.upload(fileInput(container), new File(["x"], "page1.png", { type: "image/png" }));
    expect(screen.getByText("مستني الرفع")).toBeTruthy();
    await user.type(screen.getByLabelText("اسم الورقة"), "عقد إيجار الشقة");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "ابدأ التحليل" }));

    expect(await screen.findByText("ورقتك في الطابور، هنبدأ حالًا")).toBeTruthy();
    expect(created).toEqual({ title: "عقد إيجار الشقة", files: ["docs/u1/abc"], consent: true });

    // A live event for this paper updates the sentence in the aria-live region.
    const channel = createClient().channels.get();
    const onProgress = channel.subscribe.mock.calls.find((call) => call[0] === "analysis:progress")[1];
    act(() => onProgress({ data: { documentId: "d1", stage: "ocr", page: 2, totalPages: 3, percent: 30 } }));
    expect(screen.getByText("بقرا صفحة 2 من 3")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("30");
  });
});
