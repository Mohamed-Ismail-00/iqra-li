const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeType, makeDocument } = require("../helpers");
const ReviewRequest = require("../../src/models/ReviewRequest");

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
