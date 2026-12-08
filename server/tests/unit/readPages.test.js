// Steps 1-2 with Cloudinary, Tesseract, Gemini and the PDF reader mocked.
jest.mock("../../src/services/storage", () => ({
  pageImageUrl: jest.fn((publicId, options) => `img:${publicId}:${options.page}`),
  originalUrl: jest.fn((publicId) => `orig:${publicId}`),
  fetchBytes: jest.fn(),
}));
jest.mock("../../src/services/analysis/ocr", () => ({ readPage: jest.fn() }));
jest.mock("../../src/services/analysis/gemini", () => ({ readPageImage: jest.fn() }));
jest.mock("../../src/services/analysis/pdfText", () => ({
  ...jest.requireActual("../../src/services/analysis/pdfText"),
  readPdfPages: jest.fn(),
}));

const storage = require("../../src/services/storage");
const ocr = require("../../src/services/analysis/ocr");
const gemini = require("../../src/services/analysis/gemini");
const { readPdfPages } = require("../../src/services/analysis/pdfText");
const { readPages, jpegSize } = require("../../src/services/analysis/readPages");

// A minimal JPEG header: SOI, then a SOF0 segment saying 1200 x 1600.
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x06, 0x40, 0x04, 0xb0, 0, 0, 0]);
const SOUND_TEXT =
  "البند الأول: يلتزم الطرف الثاني بسداد قيمة الإيجار الشهري في موعده المحدد\nالبند الثاني: مدة العقد سنة";
const ocrLine = (text) => ({ text, bbox: { x0: 10, y0: 20, x1: 110, y1: 50 }, confidence: 90 });
const options = { onPage: jest.fn(), checkTime: jest.fn() };

beforeEach(() => {
  jest.clearAllMocks();
  storage.fetchBytes.mockResolvedValue(JPEG);
});

describe("readPages", () => {
  test("reads the JPEG size from its header", () => {
    expect(jpegSize(JPEG)).toEqual({ width: 1200, height: 1600 });
  });

  test("a sound PDF page uses its text layer; a broken one goes to OCR", async () => {
    readPdfPages.mockResolvedValue([SOUND_TEXT, "األجرة"]); // page 2: swapped lam-alef
    ocr.readPage.mockResolvedValue({ lines: [ocrLine("سطر من الصورة")], confidence: 88 });
    const doc = { files: [{ publicId: "docs/u/p", format: "pdf", pageCount: 2 }] };

    const pages = await readPages(doc, options);

    expect(pages[0]).toMatchObject({ number: 1, source: "pdf_text", confidence: null });
    expect(pages[0].lines).toHaveLength(2);
    expect(pages[1]).toMatchObject({ number: 2, pageInFile: 2, source: "ocr", confidence: 88, width: 1200 });
    expect(pages[1].lines[0].box).toEqual({ x: 10, y: 20, w: 100, h: 30 });
    expect(storage.pageImageUrl).toHaveBeenCalledWith("docs/u/p", { page: 2, grayscale: true });
    expect(options.onPage).toHaveBeenCalledTimes(2);
  });

  test("under 70% confidence Gemini reads the page; if Gemini fails the OCR text stays", async () => {
    ocr.readPage.mockResolvedValue({ lines: [ocrLine("نص ضعيف")], confidence: 55 });
    gemini.readPageImage.mockResolvedValueOnce(["سطر أول", "سطر تاني"]);
    const doc = { files: [{ publicId: "docs/u/a", format: "jpg", pageCount: 1 }] };

    const [page] = await readPages(doc, options);
    expect(page.source).toBe("gemini");
    expect(page.lines).toEqual([
      { text: "سطر أول", box: null },
      { text: "سطر تاني", box: null },
    ]);

    gemini.readPageImage.mockRejectedValue(new Error("quota"));
    const [kept] = await readPages(doc, options);
    expect(kept.source).toBe("ocr");
    expect(kept.lines[0].text).toBe("نص ضعيف");
  });

  test("a file gone from Cloudinary fails with FILE_MISSING", async () => {
    storage.fetchBytes.mockRejectedValue(Object.assign(new Error("gone"), { status: 404 }));
    const doc = { files: [{ publicId: "docs/u/a", format: "jpg", pageCount: 1 }] };

    await expect(readPages(doc, options)).rejects.toMatchObject({ code: "FILE_MISSING" });
  });
});
