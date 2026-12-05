const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs } = require("../helpers");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

describe("roles and admin routes", () => {
  test("a user on an admin route gets 403 FORBIDDEN", async () => {
    const agent = await loginAs(await makeUser({ role: "user" }));
    const res = await agent.get("/api/v1/users");

    expect(res.status).toBe(403);
    expect(res.body.code).toBe("FORBIDDEN");
  });

  test("creating a type without names returns 400 VALIDATION with details", async () => {
    const agent = await loginAs(await makeUser({ role: "admin" }));
    const res = await agent.post("/api/v1/document-types").send({ key: "insurance" });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("VALIDATION");
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(["nameAr", "nameEn"]));
  });
});
