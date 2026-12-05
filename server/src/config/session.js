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

const sessionMiddleware = session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: cookieOptions,
  store: MongoStore.create({
    clientPromise: connectToDb().then((connection) => connection.getClient()),
    collectionName: "sessions",
    ttl: maxAgeMs / 1000,
  }),
});

module.exports = { sessionMiddleware, cookieOptions };
