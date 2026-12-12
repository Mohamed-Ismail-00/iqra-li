const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeType, makeDocument } = require("../helpers");
const ReviewRequest = require("../../src/models/ReviewRequest");
const Document = require("../../src/models/Document");
const Clause = require("../../src/models/Clause");
const RiskCategory = require("../../src/models/RiskCategory");
const Notification = require("../../src/models/Notification");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

async function doneDocument(owner) {
  const type = await makeType("rental");
  return makeDocument(owner, { status: "done", type: type._id });
}

describe("review requests", () => {
  test("request a review of a done document; a second one is 409 REVIEW_EXISTS", async () => {
    const owner = await makeUser();
    const doc = await doneDocument(owner);
    const agent = await loginAs(owner);
    const url = `/api/v1/documents/${doc._id}/review-requests`;

    const first = await agent.post(url).send({ note: "بند الغرامة" });
    expect(first.status).toBe(201);
    expect(first.body).toMatchObject({ status: "open", pageCount: 1, type: { key: "rental" } });
    expect((await agent.post(url).send({})).body.code).toBe("REVIEW_EXISTS");

    const list = await agent.get("/api/v1/review-requests");
    expect(list.body.total).toBe(1);
  });

  test("a document still being analyzed is 409 INVALID_STATE", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const res = await (await loginAs(owner)).post(`/api/v1/documents/${doc._id}/review-requests`).send({});

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("INVALID_STATE");
  });

  test("chat only while claimed, between the owner and the assigned reviewer", async () => {
    const owner = await makeUser();
    const reviewer = await makeUser({ role: "reviewer", name: "Reviewer" });
    const doc = await doneDocument(owner);
    const request = await ReviewRequest.create({ document: doc._id, user: owner._id, type: doc.type });
    const ownerAgent = await loginAs(owner);
    const url = `/api/v1/review-requests/${request._id}/messages`;

    expect((await ownerAgent.post(url).send({ text: "hello" })).status).toBe(409);

    await ReviewRequest.updateOne({ _id: request._id }, { status: "claimed", reviewer: reviewer._id });
    const sent = await ownerAgent.post(url).send({ text: "عندي سؤال" });
    expect(sent.status).toBe(201);

    const reviewerAgent = await loginAs(reviewer);
    const history = await reviewerAgent.get(url);
    expect(history.body.items[0]).toMatchObject({ text: "عندي سؤال", sender: { role: "user" } });
    const stranger = await (await loginAs(await makeUser())).get(url);
    expect(stranger.status).toBe(404);
  });
});

describe("reviewer: queue, claim, correct, finish", () => {
  async function setup() {
    const owner = await makeUser();
    const doc = await doneDocument(owner);
    await Document.updateOne(
      { _id: doc._id },
      { pages: [{ number: 1, source: "ocr" }], highestSeverity: "info" },
    );
    await RiskCategory.create({ key: "late_fee", nameAr: "غرامة تأخير", nameEn: "Late fee" });
    const clause = await Clause.create({ document: doc._id, order: 1, key: "c1", text: "غرامة", page: 1 });
    const request = await ReviewRequest.create({
      document: doc._id,
      user: owner._id,
      type: doc.type,
      note: "n",
    });
    const reviewer = await makeUser({ role: "reviewer", specialties: [doc.type] });
    return { owner, doc, clause, request, reviewer };
  }

  test("the queue shows matching open requests without the title; other specialties see nothing", async () => {
    const { request, reviewer } = await setup();
    const other = await makeUser({ role: "reviewer", specialties: [(await makeType("court"))._id] });

    const queue = await (await loginAs(reviewer)).get("/api/v1/review-requests?view=queue&type=rental");
    expect(queue.body.total).toBe(1);
    expect(queue.body.items[0]._id).toBe(String(request._id));
    expect(queue.body.items[0].documentTitle).toBeUndefined();
    expect(queue.body.items[0].user).toBeUndefined();
    expect((await (await loginAs(other)).get("/api/v1/review-requests")).body.total).toBe(0);
  });

  test("claim once; a second claim is 409; the document opens only after claiming", async () => {
    const { doc, request, reviewer } = await setup();
    const agent = await loginAs(reviewer);
    const url = `/api/v1/review-requests/${request._id}`;

    expect((await agent.get(`/api/v1/documents/${doc._id}`)).status).toBe(404);
    const claimed = await agent.patch(url).send({ status: "claimed" });
    expect(claimed.body).toMatchObject({ status: "claimed", documentTitle: "عقد إيجار" });
    expect((await agent.get(`/api/v1/documents/${doc._id}`)).body.access).toBe("reviewer");

    const second = await makeUser({ role: "reviewer", specialties: [doc.type] });
    const again = await (await loginAs(second)).patch(url).send({ status: "claimed" });
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("INVALID_STATE");
  });

  test("every edit is a correction; finishing counts them and notifies the owner", async () => {
    const { owner, doc, clause, request, reviewer } = await setup();
    const agent = await loginAs(reviewer);
    await agent.patch(`/api/v1/review-requests/${request._id}`).send({ status: "claimed" });

    const edited = await agent
      .patch(`/api/v1/clauses/${clause._id}`)
      .send({ severity: "high", categories: ["late_fee"] });
    expect(edited.body).toMatchObject({
      severity: "high",
      corrected: true,
      categories: [{ key: "late_fee" }],
    });
    expect((await Document.findById(doc._id)).highestSeverity).toBe("high");

    const added = await agent
      .post(`/api/v1/documents/${doc._id}/clauses`)
      .send({ text: "بند ناقص", page: 1, severity: "medium" });
    expect(added.status).toBe(201);
    expect(added.body.source).toBe("reviewer");
    const badPage = await agent
      .post(`/api/v1/documents/${doc._id}/clauses`)
      .send({ text: "بند", page: 3, severity: "info" });
    expect(badPage.status).toBe(400);

    const done = await agent.patch(`/api/v1/review-requests/${request._id}`).send({ status: "done" });
    expect(done.body).toMatchObject({ status: "done", correctedCount: 2 });
    expect(await Notification.countDocuments({ user: owner._id, type: "review_done" })).toBe(1);
    expect((await agent.patch(`/api/v1/clauses/${clause._id}`).send({ severity: "none" })).status).toBe(404);
  });

  test("the owner cannot edit clauses or claim", async () => {
    const { owner, clause, request } = await setup();
    const agent = await loginAs(owner);
    expect((await agent.patch(`/api/v1/clauses/${clause._id}`).send({ severity: "none" })).status).toBe(403);
    expect(
      (await agent.patch(`/api/v1/review-requests/${request._id}`).send({ status: "claimed" })).status,
    ).toBe(403);
  });
});
