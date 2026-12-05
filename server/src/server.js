// Local development only: connect to the database, then listen. Vercel uses api/index.js instead.
const { port } = require("./config/env");
const { connectToDb } = require("./config/db");
const app = require("./app");

async function start() {
  try {
    await connectToDb();
    console.log("Connected to MongoDB");
    app.listen(port, () => console.log(`API on http://localhost:${port}`));
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
}

start();
