// The logged-in user for the whole app (P5-04). The server is the real guard; this only drives the UI.
import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { setUnauthenticatedHandler } from "../api/client";

// The session cookie is httpOnly, so the page cannot see it. This flag only remembers that this
// browser logged in, so a first-time guest is not sent to GET /auth/me just to get a 401.
const SIGNED_IN = "signedIn";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState(null);
  const [sessionEnded, setSessionEnded] = useState(false);

  function signedIn(person) {
    localStorage.setItem(SIGNED_IN, "1");
    setSessionEnded(false);
    setUser(person);
    return person;
  }

  function signedOut() {
    localStorage.removeItem(SIGNED_IN);
    setUser(null);
  }

  // On load: is the session from last time still open? A 401 here means it has ended.
  async function loadUser() {
    if (!localStorage.getItem(SIGNED_IN)) return setStatus("ready");
    setStatus("loading");
    try {
      setUser(await authApi.getMe());
      setStatus("ready");
    } catch (err) {
      if (err.status === 401) {
        signedOut();
        setStatus("ready");
      } else {
        setLoadError(err.code);
        setStatus("error");
      }
    }
  }

  useEffect(() => {
    // Any request answered with UNAUTHENTICATED: the session is over, so the UI forgets the user
    // and the login page says why.
    setUnauthenticatedHandler(() => {
      setSessionEnded(true);
      signedOut();
    });
    loadUser();
  }, []);

  const login = async (email, password) => signedIn(await authApi.login(email, password));
  const register = async (fields) => signedIn(await authApi.register(fields));

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      signedOut(); // even if the request failed, the person asked to leave
    }
  }

  const value = { user, setUser, status, loadError, sessionEnded, reload: loadUser, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
