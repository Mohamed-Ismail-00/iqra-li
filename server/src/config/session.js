// Sessions are stored in MongoDB, so every serverless instance sees the same login.
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const { connectToDb } = require("./db");
const { sessionSecret, sessionTtlDays, isProduction } = require("./env");

const maxAgeMs = sessionTtlDays * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "strict",
  maxAge: maxAgeMs,
};

// The store waits until the database answers. It never rejects: a failed first connection
// would otherwise crash the whole function, health check included. Until then, the
// connectDb middleware answers each request with an error.
function waitForClient() {
  return connectToDb()
    .then((connection) => connection.getClient())
    .catch(() => new Promise((resolve) => setTimeout(resolve, 2000).unref()).then(waitForClient));
}

const sessionMiddleware = session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: cookieOptions,
  store: MongoStore.create({
    clientPromise: waitForClient(),
    collectionName: "sessions",
    ttl: maxAgeMs / 1000,
  }),
});

module.exports = { sessionMiddleware, cookieOptions };
