// One cached Mongoose connection, reused while the function instance stays warm.
const mongoose = require("mongoose");

let connecting = null;

function connectDb() {
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .catch((err) => {
        connecting = null; // let the next request try again
        throw err;
      });
  }
  return connecting;
}

// Express middleware: wait for the connection before any route runs.
async function requireDb(req, res, next) {
  await connectDb();
  next();
}

module.exports = { connectDb, requireDb };
