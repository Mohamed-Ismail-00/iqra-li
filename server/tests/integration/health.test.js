const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../../src/app");

afterAll(() => mongoose.disconnect());

describe("health", () => {
  test("GET /api/health returns 200 with the database up", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "ok", db: "up" });
    expect(typeof res.body.version).toBe("string");
  });

  test("with a wrong MONGO_URI the app still loads and health returns 503 DB_DOWN", async () => {
    const saved = process.env.MONGO_URI;
    process.env.MONGO_URI = "MONGO_URI=mongodb+srv://wrong"; // a value pasted with its name
    let freshApp;
    jest.isolateModules(() => {
      freshApp = require("../../src/app");
    });
    process.env.MONGO_URI = saved;

    const res = await request(freshApp).get("/api/health");

    expect(res.status).toBe(503);
    expect(res.body.code).toBe("DB_DOWN");
  });

  test("GET /api/docs/ serves Swagger UI with its script as a file, so helmet's CSP allows it", async () => {
    const page = await request(app).get("/api/docs/");
    const script = await request(app).get("/api/docs/swagger-ui-init.js");

    expect(page.status).toBe(200);
    expect(page.text).toContain('src="./swagger-ui-init.js"');
    expect(page.headers["content-security-policy"]).toContain("script-src 'self'");
    expect(script.status).toBe(200);
    expect(script.text).toContain("/auth/login"); // the spec from docs/api/openapi.yaml
  });
});
