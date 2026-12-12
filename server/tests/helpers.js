// Shared test helpers: clean database, make accounts and documents, log in with a cookie agent.
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../src/app");
const { connectToDb } = require("../src/config/db");
const User = require("../src/models/User");
const Document = require("../src/models/Document");
const DocumentType = require("../src/models/DocumentType");

const PASSWORD = "secret123";

async function clearDatabase() {
  await connectToDb();
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
}

async function makeUser(fields = {}) {
  const passwordHash = await bcrypt.hash(PASSWORD, 4); // low cost: tests only
  return User.create({
    name: "Test User",
    email: `user${Date.now()}${Math.random().toString(16).slice(2)}@example.com`,
    passwordHash,
    ...fields,
  });
}

// A supertest agent keeps the session cookie between requests.
async function loginAs(user) {
  const agent = request.agent(app);
  const res = await agent.post("/api/v1/auth/login").send({ email: user.email, password: PASSWORD });
  if (res.status !== 200) throw new Error(`login failed: ${res.status}`);
  return agent;
}

async function makeType(key = "rental") {
  return DocumentType.create({ key, nameAr: "إيجار", nameEn: "Rental" });
}

function makeDocument(owner, fields = {}) {
  const now = new Date();
  return Document.create({
    owner: owner._id,
    title: "عقد إيجار",
    language: "ar",
    files: [{ publicId: `docs/${owner._id}/test1`, format: "jpg", bytes: 1000, pageCount: 1 }],
    consentAt: now,
    retentionDays: 90,
    deleteAt: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
    ...fields,
  });
}

module.exports = { app, PASSWORD, clearDatabase, makeUser, loginAs, makeType, makeDocument };
