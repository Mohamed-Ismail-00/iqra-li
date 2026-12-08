// Ably connection for the logged-in user (P5-05, PLAN.en.md 5.4). The browser only subscribes; the
// token comes from our API and allows only the user's own channel and their review chats.
import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@ably/pubsub-device";
import { useAuth } from "./AuthContext";

const RealtimeContext = createContext({ client: null, userChannel: null });

export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [connection, setConnection] = useState({ client: null, userChannel: null });
  const userId = user ? user._id : null;

  useEffect(() => {
    if (!userId) return;
    const client = createClient({ authUrl: "/api/v1/realtime/token" });
    const userChannel = client.channels.get(`user:${userId}`);
    userChannel.attach().catch(() => {
      // A missed live event is not an error: pages read the same state from the API on reload.
    });
    setConnection({ client, userChannel });

    // Logout (userId becomes null) or another account: close this connection.
    return () => {
      client.close();
      setConnection({ client: null, userChannel: null });
    };
  }, [userId]);

  return <RealtimeContext.Provider value={connection}>{children}</RealtimeContext.Provider>;
}

// Pages: const { userChannel } = useRealtime(); userChannel.subscribe("analysis:progress", handler)
export function useRealtime() {
  return useContext(RealtimeContext);
}
