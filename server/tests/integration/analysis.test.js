// The whole background job (steps 1-10) against the test database.
// Cloudinary, Tesseract, Gemini and Ably are mocked; Model A, the splitter and the checks are real.
jest.mock("../../src/services/storage", () => ({
  pageImageUrl: jest.fn(() => "img"),
  originalUrl: jest.fn(() => "orig"),
  fetchBytes: jest.fn(async () => Buffer.from([0xff, 0xd8])),
  deleteFiles: jest.fn(),
}));
jest.mock("../../src/services/analysis/ocr", () => ({ readPage: jest.fn() }));
jest.mock("../../src/services/analysis/gemini", () => ({
  explainDocument: jest.fn(),
  readPageImage: jest.fn(),
}));
jest.mock("../../src/services/realtime", () => ({ publishToUser: jest.fn(), publish: jest.fn() }));

const mongoose = require("mongoose");
const { clearDatabase, makeUser, makeType, makeDocument } = require("../helpers");
const ocr = require("../../src/services/analysis/ocr");
const gemini = require("../../src/services/analysis/gemini");
const realtime = require("../../src/services/realtime");
const analyzeDocument = require("../../src/jobs/analyzeDocument");
const Document = require("../../src/models/Document");
const Clause = require("../../src/models/Clause");
const Deadline = require("../../src/models/Deadline");
const Notification = require("../../src/models/Notification");
const RiskCategory = require("../../src/models/RiskCategory");

const LINES = [
  "عقد إيجار شقة سكنية",
  "البند الأول: مدة الإيجار سنة تبدأ من 2027-01-01 ويتجدد العقد تلقائيا.",
  "البند الثاني: يدفع المستأجر القيمة الإيجارية الشهرية 3000 جنيه في أول كل شهر.",
  "البند الثالث: في حالة التأخير يلتزم المستأجر بغرامة 500 جنيه عن كل شهر.",
  "رقم قومي المستأجر 29801011234567 موبايل 01012345678",
];

const geminiAnswer = {
  summary: "عقد إيجار سنة بـ 3000 جنيه في الشهر.",
  obligations: ["تدفع الإيجار أول كل شهر"],
  deadlines: [
    { title: "بداية العقد", date: "2027-01-01", relativeText: null, clauseId: "c2" },
    { title: "دفع الإيجار", date: null, relativeText: "أول كل شهر", clauseId: "c3" },
  ],
  clauses: [
    {
      clauseId: "c2",
      plain: "العقد سنة.",
      whyRisky: "بيتجدد لوحده.",
      whatToDo: "خد بالك.",
      categories: ["auto_renewal"],
      severity: "medium",
    },
    {
      clauseId: "c4",
      plain: "فيه «غرامة 500 جنيه».",
      whyRisky: "غرامة.",
      whatToDo: "ادفع بدري.",
      categories: ["late_fee"],
      severity: "high",
    },
  ],
};

async function setup() {
  await makeType("rental");
  await makeType("other");
  await RiskCategory.create([
    { key: "auto_renewal", nameAr: "تجديد تلقائي", nameEn: "Automatic renewal" },
    { key: "late_fee", nameAr: "غرامة تأخير", nameEn: "Late fee" },
  ]);
  const owner = await makeUser();
  const doc = await makeDocument(owner, { status: "queued" });
  return { owner, doc };
}

beforeEach(async () => {
  await clearDatabase();
  jest.clearAllMocks();
  ocr.readPage.mockResolvedValue({
    lines: LINES.map((text, i) => ({
      text,
      bbox: { x0: 0, y0: i * 40, x1: 900, y1: i * 40 + 30 },
      confidence: 90,
    })),
    confidence: 90,
  });
});
afterAll(() => mongoose.disconnect());

describe("analysis job", () => {
  test("a photo goes from queued to done with clauses, deadlines, progress and a notification", async () => {
    gemini.explainDocument.mockResolvedValue(geminiAnswer);
    const { owner, doc } = await setup();

    await analyzeDocument(doc._id);

    const saved = await Document.findById(doc._id).populate("type");
    expect(saved).toMatchObject({ status: "done", percent: 100, errorCode: null, highestSeverity: "high" });
    expect(saved.type.key).toBe("rental");
    expect(saved.pages[0].source).toBe("ocr");
    expect(saved.pages[0].lines[4].text).toBe("رقم قومي المستأجر [NATIONAL_ID] موبايل [PHONE]");

    const clauses = await Clause.find({ document: doc._id }).sort("order").populate("categories");
    expect(clauses.map((clause) => clause.key)).toEqual(["c1", "c2", "c3", "c4"]);
    expect(clauses[3]).toMatchObject({ severity: "high", uncertain: false, lineStart: 3, lineEnd: 4 });
    expect(clauses[3].categories[0].key).toBe("late_fee");

    const deadlines = await Deadline.find({ document: doc._id }).sort("title");
    expect(deadlines).toHaveLength(2);
    expect(deadlines.find((d) => d.title === "دفع الإيجار").needsConfirmation).toBe(true);

    // What Gemini received was already redacted.
    const sent = gemini.explainDocument.mock.calls[0][0];
    expect(JSON.stringify(sent.clauses)).not.toMatch(/29801011234567|01012345678/);
    expect(sent.language).toBe("ar");

    const events = realtime.publishToUser.mock.calls.map((call) => call[1]);
    expect(events).toContain("analysis:progress");
    expect(events).toContain("analysis:done");
    const stages = realtime.publishToUser.mock.calls
      .filter((c) => c[1] === "analysis:progress")
      .map((c) => c[2].stage);
    expect(stages).toEqual(["ocr", "classify", "split", "score", "explain", "verify", "save"]);
    expect(await Notification.countDocuments({ user: owner._id, type: "analysis_done" })).toBe(1);
  });

  test("Gemini failing twice ends as failed / AI_FAILED with a failed event", async () => {
    gemini.explainDocument.mockRejectedValue(new Error("model down"));
    const { owner, doc } = await setup();

    await analyzeDocument(doc._id);

    const saved = await Document.findById(doc._id);
    expect(saved).toMatchObject({ status: "failed", errorCode: "AI_FAILED" });
    expect(gemini.explainDocument).toHaveBeenCalledTimes(2);
    expect(realtime.publishToUser).toHaveBeenCalledWith(owner._id, "analysis:failed", {
      documentId: doc._id,
      code: "AI_FAILED",
    });
    expect(await Notification.countDocuments({ type: "analysis_failed" })).toBe(1);
  });

  test("after 240 s the job stops with TIMEOUT", async () => {
    const { doc } = await setup();
    const realNow = Date.now;
    let shift = 0;
    jest.spyOn(Date, "now").mockImplementation(() => realNow() + shift);
    // Reading the page "takes" 5 minutes.
    const slowRead = ocr.readPage.getMockImplementation();
    ocr.readPage.mockImplementationOnce(async (image) => {
      shift = 5 * 60 * 1000;
      return slowRead(image);
    });

    await analyzeDocument(doc._id);
    Date.now.mockRestore();

    const saved = await Document.findById(doc._id);
    expect(saved).toMatchObject({ status: "failed", errorCode: "TIMEOUT" });
    expect(gemini.explainDocument).not.toHaveBeenCalled();
  });
});
