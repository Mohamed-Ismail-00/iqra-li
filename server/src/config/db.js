// One Mongoose connection, kept between requests. A warm Vercel function reuses it.
const mongoose = require("mongoose");
const { mongoUri } = require("./env");

// Turns { "$gt": "" } coming from a request into a plain value, against NoSQL injection.
// Operators the server builds itself are wrapped in mongoose.trusted().
mongoose.set("sanitizeFilter", true);

let connecting = null;

function connectToDb() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }
  if (!connecting) {
    connecting = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        // Driver 7 loads "os" with a dynamic import that fails under Jest (MongoDB bug NODE-7832);
        // passing it in is harmless everywhere else.
        runtimeAdapters: { os: require("os") },
      })
      .then(() => mongoose.connection)
      .catch((err) => {
        connecting = null; // the next request tries again
        throw err;
      });
  }
  return connecting;
}

module.exports = { connectToDb };
