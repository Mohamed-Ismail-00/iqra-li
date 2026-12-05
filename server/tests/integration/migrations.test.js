const mongoose = require("mongoose");
const { connectToDb } = require("../../src/config/db");
const indexes = require("../../migrations/001-indexes");
const documentTypes = require("../../migrations/002-document-types");
const riskCategories = require("../../migrations/003-risk-categories");
const DocumentType = require("../../src/models/DocumentType");
const RiskCategory = require("../../src/models/RiskCategory");

let db;

beforeAll(async () => {
  const connection = await connectToDb();
  db = connection.getClient().db("migrations_test"); // its own database, empty at start
  await db.dropDatabase();
});

afterAll(async () => {
  await db.dropDatabase();
  await mongoose.disconnect();
});

describe("migrations", () => {
  test("up runs twice without errors and seeds 6 types and 12 categories", async () => {
    for (let run = 0; run < 2; run++) {
      await indexes.up(db);
      await documentTypes.up(db);
      await riskCategories.up(db);
    }

    expect(await db.collection("documenttypes").countDocuments()).toBe(6);
    expect(await db.collection("riskcategories").countDocuments()).toBe(12);
    const ttl = (await db.collection("ratelimits").indexes()).find((index) => index.key.expiresAt);
    expect(ttl.expireAfterSeconds).toBe(0);
  });

  test("seeded rows pass the Mongoose schemas", async () => {
    for (const row of await db.collection("documenttypes").find().toArray()) {
      await expect(new DocumentType(row).validate()).resolves.toBeUndefined();
    }
    for (const row of await db.collection("riskcategories").find().toArray()) {
      await expect(new RiskCategory(row).validate()).resolves.toBeUndefined();
    }
  });

  test("down removes the seeded rows and the indexes", async () => {
    await riskCategories.down(db);
    await documentTypes.down(db);
    await indexes.down(db);

    expect(await db.collection("documenttypes").countDocuments()).toBe(0);
    expect(await db.collection("riskcategories").countDocuments()).toBe(0);
    expect(await db.collection("shares").indexes()).toHaveLength(1); // only _id is left
  });
});
