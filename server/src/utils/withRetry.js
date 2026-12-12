// Calls an external service again after a short, growing pause (P4-17).
// A busy service (429 or 503) gets up to 3 more tries; any other error gets one.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isBusy(err) {
  const status = err.status || err.code;
  return status === 429 || status === 503;
}

async function withRetry(fn, { baseMs = 1000 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const maxRetries = isBusy(err) ? 3 : 1;
      if (attempt >= maxRetries || err.noRetry) throw err;
      await sleep(baseMs * 2 ** attempt); // 1 s, 2 s, 4 s
    }
  }
}

module.exports = withRetry;
