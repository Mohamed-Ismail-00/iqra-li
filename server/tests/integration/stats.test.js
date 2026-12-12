const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeType, makeDocument } = require("../helpers");
const ReviewRequest = require("../../src/models/ReviewRequest");
const Clause = require("../../src/models/Clause");
const RiskCategory = require("../../src/models/RiskCategory");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

// One analyzed paper with three clauses; the reviewer corrected one of them.
async function makeReviewedPaper() {
  const owner = await makeUser({ role: "user" });
  const reviewer = await makeUser({ role: "reviewer" });
  const type = await makeType("rental");
  const penalty = await RiskCategory.create({
    key: "penalty_clause",
    nameAr: "شرط جزائي",
    nameEn: "Penalty",
  });
  const doc = await makeDocument(owner, { type: type._id, status: "done", processingMs: 20000 });
  await makeDocument(owner, { type: type._id, status: "done", processingMs: 40000 });
  await Clause.create([
    {
      document: doc._id,
      order: 1,
      key: "c1",
      text: "غرامة",
      page: 1,
      severity: "high",
      categories: [penalty._id],
    },
    {
      document: doc._id,
      order: 2,
      key: "c2",
      text: "مدة",
      page: 1,
      severity: "info",
      categories: [penalty._id],
    },
    { document: doc._id, order: 3, key: "c3", text: "بند", page: 1, editedBy: reviewer._id },
  ]);
  await ReviewRequest.create({
    document: doc._id,
    user: owner._id,
    reviewer: reviewer._id,
    type: type._id,
    status: "done",
    doneAt: new Date("2026-12-10T10:00:00Z"),
  });
}

describe("admin stats", () => {
  test("a user gets 403 and a reversed range gets 400", async () => {
    const user = await loginAs(await makeUser({ role: "user" }));
    expect((await user.get("/api/v1/stats/overview")).status).toBe(403);

    const admin = await loginAs(await makeUser({ role: "admin" }));
    const res = await admin.get("/api/v1/stats/overview?from=2026-12-10&to=2026-12-01");
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe("to");
  });

  test("overview, types, risks and processing time count only totals", async () => {
    await makeReviewedPaper();
    const admin = await loginAs(await makeUser({ role: "admin" }));

    const overview = await admin.get("/api/v1/stats/overview");
    expect(overview.body).toMatchObject({ users: 1, reviewers: 1, documents: 2, documentsDone: 2 });

    const types = await admin.get("/api/v1/stats/documents-by-type");
    expect(types.body.items).toEqual([{ key: "rental", nameAr: "إيجار", nameEn: "Rental", count: 2 }]);

    const risks = await admin.get("/api/v1/stats/risk-distribution");
    expect(risks.body.items[0]).toMatchObject({ key: "penalty_clause", high: 1, medium: 0, info: 1 });

    const time = await admin.get("/api/v1/stats/processing-time");
    expect(time.body).toMatchObject({ documents: 2, averageMs: 30000 });
  });

  test("ai accuracy is the corrected share of clauses in finished reviews, per Saturday week", async () => {
    await makeReviewedPaper();
    const admin = await loginAs(await makeUser({ role: "admin" }));

    const res = await admin.get("/api/v1/stats/ai-accuracy");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ reviewedDocuments: 1, clauses: 3, corrected: 1, correctedRatio: 0.333 });
    expect(res.body.weekly).toEqual([{ weekStart: "2026-12-05", correctedRatio: 0.333 }]);

    const outside = await admin.get("/api/v1/stats/ai-accuracy?from=2026-12-11");
    expect(outside.body).toMatchObject({ reviewedDocuments: 0, clauses: 0, correctedRatio: 0 });
  });
});
