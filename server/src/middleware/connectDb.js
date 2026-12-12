const { connectToDb } = require("../config/db");

// Waits for the cached connection before any route touches the database.
async function connectDb(req, res, next) {
  try {
    await connectToDb();
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = connectDb;
