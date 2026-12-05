// Indexes for the list queries and the unique rules (docs/erd.md section 5).
// Same keys and names as the Mongoose schemas, so running both is safe.
const INDEXES = [
  ["users", { email: 1 }, { unique: true }],
  ["documenttypes", { key: 1 }, { unique: true }],
  ["riskcategories", { key: 1 }, { unique: true }],
  ["documents", { owner: 1, createdAt: -1 }, {}],
  ["clauses", { document: 1, order: 1 }, {}],
  ["clauses", { document: 1, key: 1 }, { unique: true }],
  ["deadlines", { user: 1, date: 1 }, {}],
  ["notifications", { user: 1, isRead: 1 }, {}],
  ["reviewrequests", { status: 1, reviewer: 1 }, {}],
  ["shares", { document: 1, viewer: 1 }, { unique: true }],
  ["shares", { viewer: 1 }, {}],
  ["messages", { reviewRequest: 1, createdAt: 1 }, {}],
  ["ratelimits", { key: 1 }, { unique: true }],
  ["ratelimits", { expiresAt: 1 }, { expireAfterSeconds: 0 }], // TTL: MongoDB deletes old counters
];

module.exports = {
  async up(db) {
    for (const [collection, keys, options] of INDEXES) {
      await db.collection(collection).createIndex(keys, options);
    }
  },

  async down(db) {
    for (const [collection, keys] of INDEXES) {
      await db.collection(collection).dropIndex(keys);
    }
  },
};
