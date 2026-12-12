// The Express app: settings, middleware, routes, then errors. Exported without listen():
// server.js listens locally and api/index.js hands it to Vercel.
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const { appUrl, isProduction } = require("./config/env");
const { sessionMiddleware } = require("./config/session");
const connectDb = require("./middleware/connectDb");
const rateLimit = require("./middleware/rateLimit");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const { getHealth } = require("./controllers/health.controller");

const app = express();

// 1. Settings: Vercel sits in front of us, so trust its proxy for the client IP and HTTPS.
app.set("trust proxy", 1);

// 2. Middleware
app.use(helmet());
const allowedOrigins = isProduction ? [appUrl] : [appUrl, "http://localhost:5173"];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));

// Health and docs come before the database middleware: health must answer 503 when the DB is down.
app.get("/api/health", getHealth);
app.use("/api/docs", require("./routes/docs.routes"));

app.use(connectDb);
app.use(sessionMiddleware);
app.use("/api", rateLimit({ name: "general", max: 100, windowMinutes: 1, by: "ip" }));

// 3. Routes
app.use("/api/v1/auth", require("./routes/auth.routes"));
app.use("/api/v1/document-types", require("./routes/documentTypes.routes"));
app.use("/api/v1/risk-categories", require("./routes/riskCategories.routes"));
app.use("/api/v1/users", require("./routes/users.routes"));
app.use("/api/v1/documents", require("./routes/documents.routes"));
app.use("/api/v1/uploads", require("./routes/uploads.routes"));
app.use("/api/v1/realtime", require("./routes/realtime.routes"));
app.use("/api/v1/deadlines", require("./routes/deadlines.routes"));
app.use("/api/v1/shares", require("./routes/shares.routes"));
app.use("/api/v1/review-requests", require("./routes/reviews.routes"));
app.use("/api/v1/clauses", require("./routes/clauses.routes"));
app.use("/api/v1/stats", require("./routes/stats.routes"));

// 4. Not found, then 5. errors
app.use(notFound);
app.use(errorHandler);

module.exports = app;
