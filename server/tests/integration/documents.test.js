const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeType, makeDocument } = require("../helpers");
const Clause = require("../../src/models/Clause");
const storage = require("../../src/services/storage");

// No real Cloudinary calls in tests.
jest.spyOn(storage, "deleteFiles").mockResolvedValue();

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

describe("documents", () => {
  test("another user's document returns 404, not 403", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const agent = await loginAs(await makeUser());

    const res = await agent.get(`/api/v1/documents/${doc._id}`);

    expect(res.status).toBe(404);
    expect(res.body.code).toBe("NOT_FOUND");
  });

  test("an invalid id returns 400 INVALID_ID", async () => {
    const agent = await loginAs(await makeUser());
    const res = await agent.get("/api/v1/documents/not-an-id");

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("INVALID_ID");
  });

  test("the list has the shape { items, page, limit, total }", async () => {
    const owner = await makeUser();
    for (let i = 0; i < 3; i++) await makeDocument(owner, { title: `ورقة ${i}` });
    const agent = await loginAs(owner);

    const res = await agent.get("/api/v1/documents?page=1&limit=2");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 2, total: 3 });
    expect(res.body.items).toHaveLength(2);
    expect(res.body.items[0].files).toBeUndefined(); // storage ids stay on the server
  });

  test("filter by type key returns only that type", async () => {
    const rental = await makeType("rental");
    const bank = await makeType("bank");
    const owner = await makeUser();
    await makeDocument(owner, { type: rental._id });
    await makeDocument(owner, { type: bank._id });
    const agent = await loginAs(owner);

    const res = await agent.get("/api/v1/documents?type=bank");

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.items[0].type.key).toBe("bank");
  });

  test("deleting a document removes its clauses", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    await Clause.create({ document: doc._id, order: 1, key: "c1", text: "البند الأول", page: 1 });
    const agent = await loginAs(owner);

    const res = await agent.delete(`/api/v1/documents/${doc._id}`);

    expect(res.status).toBe(200);
    expect(await Clause.countDocuments({ document: doc._id })).toBe(0);
    expect(storage.deleteFiles).toHaveBeenCalledWith([`docs/${owner._id}/test1`]);
  });
});
