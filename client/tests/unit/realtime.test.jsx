// The Ably connection opens after login on the user's channel and closes on logout (P5-05).
import { describe, expect, test } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createClient } from "@ably/pubsub-device"; // the fake from tests/setup.js
import { demoUser, emptyList, mockFetch, renderApp, rememberLogin } from "../helpers";

describe("realtime", () => {
  test("a guest opens no connection", async () => {
    mockFetch({ "GET /auth/me": [401, { code: "UNAUTHENTICATED" }] });
    renderApp("/");
    await screen.findByRole("heading", { level: 1 });
    expect(createClient).not.toHaveBeenCalled();
  });

  test("connects with our token URL on the user's channel, and closes on logout", async () => {
    rememberLogin();
    mockFetch({
      "GET /auth/me": [200, demoUser],
      "GET /documents": [200, emptyList],
      "POST /auth/logout": [200, { ok: true }],
    });
    renderApp("/documents");
    const user = userEvent.setup();

    await waitFor(() => expect(createClient).toHaveBeenCalledWith({ authUrl: "/api/v1/realtime/token" }));
    const client = createClient.mock.results[0].value;
    expect(client.channels.get).toHaveBeenCalledWith("user:u1");

    await user.click(await screen.findByRole("button", { name: "اخرج" }));
    await waitFor(() => expect(client.close).toHaveBeenCalled());
  });
});
