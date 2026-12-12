const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeDocument } = require("../helpers");
const Deadline = require("../../src/models/Deadline");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

describe("deadlines", () => {
  test("add, list with the document title, then confirm a relative deadline", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const relative = await Deadline.create({
      document: doc._id,
      user: owner._id,
      title: "الإخطار",
      needsConfirmation: true,
      relativeText: "خلال 15 يوم",
      source: "ai",
    });
    const agent = await loginAs(owner);

    const created = await agent
      .post("/api/v1/deadlines")
      .send({ document: String(doc._id), title: "التجديد", date: "2027-01-31" });
    expect(created.status).toBe(201);
    expect(created.body.documentTitle).toBe("عقد إيجار");

    const list = await agent.get("/api/v1/deadlines?needsConfirmation=true");
    expect(list.body.total).toBe(1);
    expect(list.body.items[0].remind7Sent).toBeUndefined();

    const confirmed = await agent.patch(`/api/v1/deadlines/${relative._id}`).send({ date: "2027-02-14" });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.needsConfirmation).toBe(false);
  });

  test("another user's document or deadline is 404", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const deadline = await Deadline.create({
      document: doc._id,
      user: owner._id,
      title: "x",
      date: new Date(),
    });
    const agent = await loginAs(await makeUser());

    const create = await agent
      .post("/api/v1/deadlines")
      .send({ document: String(doc._id), title: "x", date: "2027-01-01" });
    const remove = await agent.delete(`/api/v1/deadlines/${deadline._id}`);

    expect(create.status).toBe(404);
    expect(remove.status).toBe(404);
  });

  test(".ics is an all-day event; without a date it is 409", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const dated = await Deadline.create({
      document: doc._id,
      user: owner._id,
      title: "جلسة, المحكمة",
      date: new Date("2027-03-01T00:00:00Z"),
    });
    const undated = await Deadline.create({
      document: doc._id,
      user: owner._id,
      title: "y",
      needsConfirmation: true,
    });
    const agent = await loginAs(owner);

    const ics = await agent.get(`/api/v1/deadlines/${dated._id}/ics`);
    expect(ics.status).toBe(200);
    expect(ics.headers["content-type"]).toContain("text/calendar");
    expect(ics.text).toContain("DTSTART;VALUE=DATE:20270301");
    expect(ics.text).toContain("SUMMARY:جلسة\\, المحكمة");

    const missing = await agent.get(`/api/v1/deadlines/${undated._id}/ics`);
    expect(missing.status).toBe(409);
    expect(missing.body.code).toBe("INVALID_STATE");
  });

  test("a bad date is 400 VALIDATION", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const agent = await loginAs(owner);

    const res = await agent
      .post("/api/v1/deadlines")
      .send({ document: String(doc._id), title: "x", date: "31/01/2027" });

    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe("date");
  });
});
