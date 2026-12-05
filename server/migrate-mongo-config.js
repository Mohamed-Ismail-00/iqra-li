// migrate-mongo settings. The database comes from MONGO_URI (staging or production).
require("dotenv").config({ quiet: true });

module.exports = {
  mongodb: {
    url: process.env.MONGO_URI,
    options: {},
  },
  migrationsDir: "migrations",
  changelogCollectionName: "changelog",
  migrationFileExtension: ".js",
  useFileHash: false,
  moduleSystem: "commonjs",
};
