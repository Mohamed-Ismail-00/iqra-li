// Local only (like lecture 9): connect to the DB first, then listen.
const app = require("./app");
const { connectDb } = require("./db");

const port = Number(process.env.PORT) || 3000;

connectDb().then(() => {
  app.listen(port, () => console.log(`Spike on http://localhost:${port}`));
});
