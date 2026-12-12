// Where each role lands after logging in.
export default function homePath(role) {
  if (role === "reviewer") return "/reviewer";
  if (role === "admin") return "/settings";
  return "/documents";
}
