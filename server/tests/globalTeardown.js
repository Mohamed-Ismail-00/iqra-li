module.exports = async function () {
  await globalThis.__MONGO__.stop();
};
