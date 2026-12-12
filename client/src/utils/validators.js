// Live form checks (P5-08), the same rules as server/src/validators/auth.js. Each function returns a
// translation key for the message, or "" when the value is fine.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkName(name) {
  const length = name.trim().length;
  return length >= 2 && length <= 80 ? "" : "validation.nameLength";
}

export function checkEmail(email) {
  if (email.trim() === "") return "validation.emailRequired";
  return EMAIL.test(email.trim()) ? "" : "validation.emailFormat";
}

export function checkNewPassword(password) {
  const ok =
    password.length >= 8 &&
    password.length <= 72 &&
    /[A-Za-z؀-ۿ]/.test(password) && // a Latin or Arabic letter
    /\d/.test(password);
  return ok ? "" : "validation.passwordRule";
}

// At login only "is it filled in": the password rule is not told to someone guessing.
export function checkLogin({ email, password }) {
  return {
    email: checkEmail(email),
    password: password === "" ? "validation.passwordRequired" : "",
  };
}

export function checkRegister({ name, email, password }) {
  return { name: checkName(name), email: checkEmail(email), password: checkNewPassword(password) };
}

export function hasErrors(errors) {
  return Object.values(errors).some((message) => message !== "");
}
