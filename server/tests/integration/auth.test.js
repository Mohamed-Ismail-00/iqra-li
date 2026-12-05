const request = require("supertest");
const mongoose = require("mongoose");
const { app, PASSWORD, clearDatabase, makeUser, loginAs } = require("../helpers");

beforeEach(clearDatabase);
afterAll(() => mongoose.disconnect());

const newUser = { name: "Mona Adel", email: "mona@example.com", password: "secret123", language: "ar" };

describe("auth", () => {
  test("register returns 201 with the user and always the user role", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ ...newUser, role: "admin" });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("mona@example.com");
    expect(res.body.role).toBe("user");
    expect(res.body.passwordHash).toBeUndefined();
  });

  test("register with an existing email returns 409 EMAIL_TAKEN", async () => {
    await request(app).post("/api/v1/auth/register").send(newUser);
    const res = await request(app).post("/api/v1/auth/register").send(newUser);

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("EMAIL_TAKEN");
  });

  test("a wrong password returns 401 INVALID_CREDENTIALS", async () => {
    const user = await makeUser();
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: user.email, password: "wrong-pass1" });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("INVALID_CREDENTIALS");
  });

  test("login sets an httpOnly, SameSite=Strict session cookie", async () => {
    const user = await makeUser();
    const res = await request(app).post("/api/v1/auth/login").send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(200);
    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toMatch(/^connect\.sid=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
  });

  test("me returns 200 with a session and 401 without one", async () => {
    const user = await makeUser();
    const agent = await loginAs(user);

    const withSession = await agent.get("/api/v1/auth/me");
    expect(withSession.status).toBe(200);
    expect(withSession.body.email).toBe(user.email);

    const without = await request(app).get("/api/v1/auth/me");
    expect(without.status).toBe(401);
    expect(without.body.code).toBe("UNAUTHENTICATED");
  });

  test("after logout, me returns 401", async () => {
    const agent = await loginAs(await makeUser());

    const logout = await agent.post("/api/v1/auth/logout");
    expect(logout.status).toBe(200);

    const me = await agent.get("/api/v1/auth/me");
    expect(me.status).toBe(401);
  });

  test("the 11th login try in 15 minutes returns 429 RATE_LIMIT", async () => {
    const tries = { email: "nobody@example.com", password: "wrong-pass1" };
    for (let i = 0; i < 10; i++) {
      const res = await request(app).post("/api/v1/auth/login").send(tries);
      expect(res.status).toBe(401);
    }
    const blocked = await request(app).post("/api/v1/auth/login").send(tries);

    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe("RATE_LIMIT");
  });
});
