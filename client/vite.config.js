import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the API runs on :4000 (server/src/server.js); /api is sent there so cookies stay same-origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:4000" },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.js"],
    include: ["tests/unit/**/*.test.{js,jsx}"],
  },
});
