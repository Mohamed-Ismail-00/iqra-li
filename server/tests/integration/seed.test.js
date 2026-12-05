const mongoose = require("mongoose");
const { clearDatabase } = require("../helpers");
const documentTypes = require("../../migrations/002-document-types");
const riskCategories = require("../../migrations/003-risk-categories");
const { seed } = require("../../scripts/seed");
const User = require("../../src/models/User");
const Document = require("../../src/models/Document");
const Clause = require("../../src/models/Clause");
const Deadline = require("../../src/models/Deadline");

beforeAll(async () => {
  await clearDatabase();
  process.env.SEED_ADMIN_EMAIL = "admin@example.com";
  process.env.SEED_REVIEWER_EMAIL = "reviewer@example.com";
  process.env.SEED_USER_EMAIL = "demo@example.com";
  process.env.SEED_PASSWORD = "demo12345";
});

afterAll(async () => {
  await clearDatabase();
  await mongoose.disconnect();
});

describe("seed script", () => {
  test("stops with a clear message when migrations did not run", async () => {
    await expect(seed()).rejects.toThrow("Run npm run migrate first");
  });

  test("creates 23 accounts and 3 analyzed documents, and a second run adds nothing", async () => {
    await documentTypes.up(mongoose.connection.db);
    await riskCategories.up(mongoose.connection.db);

    expect(await seed()).toEqual({ users: 23, documents: 3 });
    expect(await seed()).toEqual({ users: 23, documents: 0 });

    expect(await User.countDocuments()).toBe(23);
    expect(await Document.countDocuments({ status: "done" })).toBe(3);
    expect(await Clause.countDocuments()).toBe(13);
    expect(await Deadline.countDocuments({ needsConfirmation: true })).toBe(1);
  });

  test("the demo rental document has the right highest severity and populated categories", async () => {
    const rental = await Document.findOne({ title: "عقد إيجار شقة (مثال)" });
    const penalty = await Clause.findOne({ document: rental._id, key: "c3" }).populate("categories");

    expect(rental.highestSeverity).toBe("high");
    expect(penalty.categories.map((category) => category.key)).toEqual(["penalty_clause"]);
  });

  test("the demo reviewer has two specialties", async () => {
    const reviewer = await User.findOne({ email: "reviewer@example.com" }).populate("specialties");
    expect(reviewer.toJSON().specialties).toEqual(["rental", "employment"]);
  });
});
