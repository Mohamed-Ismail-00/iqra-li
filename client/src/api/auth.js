import { request } from "./client";

export const getMe = () => request("/auth/me");
export const login = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });
export const register = (fields) => request("/auth/register", { method: "POST", body: fields });
export const logout = () => request("/auth/logout", { method: "POST" });
export const updateMe = (changes) => request("/auth/me", { method: "PATCH", body: changes });
