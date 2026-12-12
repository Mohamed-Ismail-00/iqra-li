const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeDocument } = require("../helpers");
const Notification = require("../../src/models/Notification");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

describe("shares", () => {
  test("share by email: the viewer is notified, reads the document, and cannot ask questions", async () => {
    const owner = await makeUser({ name: "Owner" });
    const viewer = await makeUser();
    const doc = await makeDocument(owner);
    const ownerAgent = await loginAs(owner);

    const res = await ownerAgent
      .post(`/api/v1/documents/${doc._id}/shares`)
      .send({ email: viewer.email.toUpperCase() });
    expect(res.status).toBe(201);
    expect(res.body.viewer.email).toBe(viewer.email);
    expect(await Notification.countDocuments({ user: viewer._id, type: "document_shared" })).toBe(1);

    const viewerAgent = await loginAs(viewer);
    const read = await viewerAgent.get(`/api/v1/documents/${doc._id}`);
    expect(read.body.access).toBe("viewer");
    const withMe = await viewerAgent.get("/api/v1/shares/with-me");
    expect(withMe.body.items[0]).toMatchObject({
      owner: { name: "Owner" },
      document: { title: "عقد إيجار" },
    });
    const ask = await viewerAgent
      .post(`/api/v1/documents/${doc._id}/questions`)
      .send({ question: "سؤال تجربة" });
    expect(ask.status).toBe(404);
  });

  test("sharing with yourself is 400, twice is 409, an unknown email is 404", async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const doc = await makeDocument(owner);
    const agent = await loginAs(owner);
    const url = `/api/v1/documents/${doc._id}/shares`;

    expect((await agent.post(url).send({ email: owner.email })).body.code).toBe("SHARE_SELF");
    await agent.post(url).send({ email: viewer.email });
    expect((await agent.post(url).send({ email: viewer.email })).status).toBe(409);
    expect((await agent.post(url).send({ email: "nobody@example.com" })).body.code).toBe("USER_NOT_FOUND");
  });

  test("the viewer can remove a share; a stranger cannot", async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const doc = await makeDocument(owner);
    const created = await (
      await loginAs(owner)
    )
      .post(`/api/v1/documents/${doc._id}/shares`)
      .send({ email: viewer.email });

    const stranger = await (await loginAs(await makeUser())).delete(`/api/v1/shares/${created.body._id}`);
    const byViewer = await (await loginAs(viewer)).delete(`/api/v1/shares/${created.body._id}`);

    expect(stranger.status).toBe(404);
    expect(byViewer.status).toBe(200);
  });
});
