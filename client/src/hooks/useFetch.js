// Loads data for a screen and tracks its state (lecture 6: async/await, try/catch, response.ok is
// checked inside api/client.js). status: "loading" | "success" | "error".
import { useCallback, useEffect, useState } from "react";

export default function useFetch(load, deps) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true; // ignore an answer that arrives after the screen moved on

    async function run() {
      setState((previous) => ({ ...previous, status: "loading", error: null }));
      try {
        const data = await load();
        if (current) setState({ status: "success", data, error: null });
      } catch (err) {
        if (current) setState({ status: "error", data: null, error: err.code || "UNKNOWN" });
      }
    }

    run();
    return () => {
      current = false;
    };
  }, [...deps, attempt]);

  // Stable between renders, so a child can list it in its effect dependencies.
  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, retry };
}
