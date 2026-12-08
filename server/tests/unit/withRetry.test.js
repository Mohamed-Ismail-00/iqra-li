const withRetry = require("../../src/utils/withRetry");

const busy = () => Object.assign(new Error("busy"), { status: 429 });

describe("withRetry", () => {
  test("an ordinary error is retried once", async () => {
    const fn = jest.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValue("ok");
    await expect(withRetry(fn, { baseMs: 0 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);

    const failing = jest.fn().mockRejectedValue(new Error("boom"));
    await expect(withRetry(failing, { baseMs: 0 })).rejects.toThrow("boom");
    expect(failing).toHaveBeenCalledTimes(2);
  });

  test("a busy service (429/503) is retried up to 3 times", async () => {
    const fn = jest.fn().mockRejectedValue(busy());
    await expect(withRetry(fn, { baseMs: 0 })).rejects.toThrow("busy");
    expect(fn).toHaveBeenCalledTimes(4);
  });

  test("an error marked noRetry is not repeated", async () => {
    const fn = jest.fn().mockRejectedValue(Object.assign(new Error("final"), { noRetry: true }));
    await expect(withRetry(fn, { baseMs: 0 })).rejects.toThrow("final");
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
