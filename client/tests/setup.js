// Runs before every test file: a clean page, no saved settings, and fakes for what jsdom lacks.
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Ably is never contacted in tests (PLAN.en.md 3.2): every test sees this fake client.
vi.mock("@ably/pubsub-device", () => {
  const channel = { attach: vi.fn(() => Promise.resolve()), subscribe: vi.fn(), unsubscribe: vi.fn() };
  const client = { channels: { get: vi.fn(() => channel) }, close: vi.fn() };
  return { createClient: vi.fn(() => client) };
});

// jsdom has no matchMedia; the device is "light" and asks for reduced motion (so animated numbers
// show their final value at once) unless a test says otherwise.
window.matchMedia = vi.fn((query) => ({
  matches: query.includes("reduced-motion"),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

// jsdom has no ResizeObserver; Recharts' ResponsiveContainer needs one (admin dashboard).
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeEach(() => {
  localStorage.clear();
  const html = document.documentElement;
  html.lang = "ar";
  html.dir = "rtl";
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
