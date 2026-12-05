// Starts one in-memory MongoDB for the whole test run.
const { MongoMemoryServer } = require("mongodb-memory-server");

module.exports = async function () {
  const mongo = await MongoMemoryServer.create();
  globalThis.__MONGO__ = mongo;
  process.env.TEST_MONGO_URI = mongo.getUri("iqrali-test");
};
