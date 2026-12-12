import { describe, expect, test, vi } from "vitest";
import { request, setUnauthenticatedHandler } from "../../src/api/client";
import { jsonResponse } from "../helpers";

describe("api/client request()", () => {
  test("sends JSON with same-origin cookies and returns the body", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(request("/auth/login", { method: "POST", body: { email: "a@b.co" } })).resolves.toEqual({
      ok: true,
    });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/v1/auth/login");
    expect(options.credentials).toBe("same-origin");
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(options.body).toBe('{"email":"a@b.co"}');
  });

  test("a failed response throws its status and server code", async () => {
    vi.stubGlobal("fetch", async () => jsonResponse(409, { error: "x", code: "EMAIL_TAKEN" }));
    await expect(request("/auth/register")).rejects.toMatchObject({ status: 409, code: "EMAIL_TAKEN" });
  });

  test("a 5xx without a JSON body becomes SERVER_ERROR", async () => {
    vi.stubGlobal("fetch", async () => new Response("<html>bad gateway</html>", { status: 502 }));
    await expect(request("/documents")).rejects.toMatchObject({ status: 502, code: "SERVER_ERROR" });
  });

  test("no connection becomes NETWORK", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(request("/documents")).rejects.toMatchObject({ code: "NETWORK" });
  });

  test("only UNAUTHENTICATED clears the session, not a wrong password", async () => {
    const handler = vi.fn();
    setUnauthenticatedHandler(handler);

    vi.stubGlobal("fetch", async () => jsonResponse(401, { code: "INVALID_CREDENTIALS" }));
    await expect(request("/auth/login")).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();

    vi.stubGlobal("fetch", async () => jsonResponse(401, { code: "UNAUTHENTICATED" }));
    await expect(request("/documents")).rejects.toThrow();
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
