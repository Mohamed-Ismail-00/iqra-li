// Fills a database with demo data (PLAN.en.md P2-09). Run "npm run migrate" first.
// Safe to run twice: existing accounts and documents are left as they are. Fake data only.
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { connectToDb } = require("../src/config/db");
const User = require("../src/models/User");
const DocumentType = require("../src/models/DocumentType");
const RiskCategory = require("../src/models/RiskCategory");
const Document = require("../src/models/Document");
const Clause = require("../src/models/Clause");
const Deadline = require("../src/models/Deadline");
const demoDocuments = require("../seed-data/analyzed-documents.json");

const DAY_MS = 24 * 60 * 60 * 1000;
const SEVERITY_ORDER = ["none", "info", "medium", "high"];
const FAKE_NAMES = [
  "أحمد سامي", "منى عادل", "كريم فؤاد", "سارة نبيل", "عمر حسن",
  "ياسمين طارق", "محمود رأفت", "هبة صلاح", "يوسف مجدي", "نورا شريف",
  "خالد عصام", "ريم أشرف", "مصطفى وائل", "دينا هشام", "طارق جمال",
  "آية حمدي", "حسام لطفي", "سلمى رامي", "إسلام فتحي", "مريم ناصر",
]; // prettier-ignore

function readSeedAccounts() {
  const { SEED_ADMIN_EMAIL, SEED_REVIEWER_EMAIL, SEED_USER_EMAIL, SEED_PASSWORD } = process.env;
  if (!SEED_ADMIN_EMAIL || !SEED_REVIEWER_EMAIL || !SEED_USER_EMAIL || !SEED_PASSWORD) {
    throw new Error("Set SEED_ADMIN_EMAIL, SEED_REVIEWER_EMAIL, SEED_USER_EMAIL and SEED_PASSWORD.");
  }
  if (SEED_PASSWORD.length < 8) throw new Error("SEED_PASSWORD must be at least 8 characters.");

  return [
    { name: "مدير المنصة", email: SEED_ADMIN_EMAIL, role: "admin" },
    { name: "مراجع تجريبي", email: SEED_REVIEWER_EMAIL, role: "reviewer" },
    { name: "مستخدم تجريبي", email: SEED_USER_EMAIL, role: "user" },
  ];
}

// Creates the account once; a second run returns the existing one unchanged.
async function findOrCreateUser(fields, passwordHash) {
  const email = fields.email.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) return existing;
  return User.create({ ...fields, email, passwordHash });
}

// Maps each key ("rental", "penalty_clause") to its _id.
async function idsByKey(Model) {
  const rows = await Model.find().select("key");
  return new Map(rows.map((row) => [row.key, row._id]));
}

function highestSeverity(clauses) {
  return clauses.reduce(
    (worst, clause) =>
      SEVERITY_ORDER.indexOf(clause.severity) > SEVERITY_ORDER.indexOf(worst) ? clause.severity : worst,
    "none",
  );
}

// Page 1 holds every clause as one line, like a short text PDF.
function buildPages(demo) {
  return [
    { number: 1, file: 0, source: "pdf_text", lines: demo.clauses.map((clause) => ({ text: clause.text })) },
  ];
}

async function createDocument(demo, owner, typeIds) {
  const now = new Date();
  return Document.create({
    owner: owner._id,
    title: demo.title,
    type: typeIds.get(demo.type),
    typeConfidence: 0.95,
    language: demo.language,
    files: [{ publicId: `seed/${demo.slug}`, format: "pdf", bytes: 20000, pageCount: 1 }],
    pages: buildPages(demo),
    status: "done",
    percent: 100,
    summary: demo.summary,
    obligations: demo.obligations,
    highestSeverity: highestSeverity(demo.clauses),
    consentAt: now,
    retentionDays: 90,
    deleteAt: new Date(now.getTime() + 90 * DAY_MS),
    startedAt: now,
    processingMs: demo.processingMs,
  });
}

function createClauses(demo, document, categoryIds) {
  return Clause.insertMany(
    demo.clauses.map((clause, index) => ({
      ...clause,
      document: document._id,
      order: index + 1,
      key: `c${index + 1}`,
      lineStart: index,
      lineEnd: index,
      categories: clause.categories.map((key) => categoryIds.get(key)),
    })),
  );
}

// "clause" in the JSON is the clause number (1 = first clause).
function createDeadlines(demo, document, clauses) {
  const now = Date.now();
  return Deadline.insertMany(
    demo.deadlines.map((deadline) => ({
      document: document._id,
      user: document.owner,
      clause: clauses[deadline.clause - 1]._id,
      title: deadline.title,
      date: deadline.inDays === undefined ? null : new Date(now + deadline.inDays * DAY_MS),
      relativeText: deadline.relativeText || null,
      needsConfirmation: Boolean(deadline.relativeText),
      source: "ai",
    })),
  );
}

async function seedDocuments(owner, typeIds, categoryIds) {
  let created = 0;
  for (const demo of demoDocuments) {
    if (await Document.exists({ owner: owner._id, title: demo.title })) continue;
    const document = await createDocument(demo, owner, typeIds);
    const clauses = await createClauses(demo, document, categoryIds);
    await createDeadlines(demo, document, clauses);
    created++;
  }
  return created;
}

async function seed() {
  const accounts = readSeedAccounts();
  await connectToDb();

  const typeIds = await idsByKey(DocumentType);
  const categoryIds = await idsByKey(RiskCategory);
  if (typeIds.size === 0 || categoryIds.size === 0) {
    throw new Error("No document types or risk categories. Run npm run migrate first.");
  }

  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD, 12);
  const seeded = [];
  for (const account of accounts) seeded.push(await findOrCreateUser(account, passwordHash));
  const [, reviewer, user] = seeded;

  // The demo reviewer reviews rental and employment documents.
  reviewer.specialties = [typeIds.get("rental"), typeIds.get("employment")];
  await reviewer.save();

  for (const [index, name] of FAKE_NAMES.entries()) {
    const number = String(index + 1).padStart(2, "0");
    await findOrCreateUser({ name, email: `user${number}@example.com`, role: "user" }, passwordHash);
  }

  const documents = await seedDocuments(user, typeIds, categoryIds);
  return { users: seeded.length + FAKE_NAMES.length, documents };
}

if (require.main === module) {
  seed()
    .then((result) => console.log(`Seed done: ${result.users} accounts, ${result.documents} new documents.`))
    .catch((error) => {
      console.error(`Seed failed: ${error.message}`);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}

module.exports = { seed };
