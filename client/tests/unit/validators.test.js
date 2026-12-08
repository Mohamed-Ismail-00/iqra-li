import { describe, expect, test } from "vitest";
import {
  checkEmail,
  checkLogin,
  checkName,
  checkNewPassword,
  checkRegister,
  hasErrors,
} from "../../src/utils/validators";

describe("validators", () => {
  test("email", () => {
    expect(checkEmail("")).toBe("validation.emailRequired");
    expect(checkEmail("mona@")).toBe("validation.emailFormat");
    expect(checkEmail(" mona@example.com ")).toBe("");
  });

  test("name length 2 to 80", () => {
    expect(checkName("م")).toBe("validation.nameLength");
    expect(checkName("منى")).toBe("");
  });

  test("new password: 8+ characters with a letter and a digit (Arabic letters count)", () => {
    expect(checkNewPassword("abcdefgh")).toBe("validation.passwordRule");
    expect(checkNewPassword("1234567")).toBe("validation.passwordRule");
    expect(checkNewPassword("abcdefg1")).toBe("");
    expect(checkNewPassword("كلمةسر12")).toBe("");
  });

  test("login only checks that the password is filled in", () => {
    expect(checkLogin({ email: "a@b.co", password: "x" })).toEqual({ email: "", password: "" });
    expect(hasErrors(checkLogin({ email: "a@b.co", password: "" }))).toBe(true);
  });

  test("register checks all three fields", () => {
    const errors = checkRegister({ name: "", email: "bad", password: "short" });
    expect(Object.values(errors).every(Boolean)).toBe(true);
  });
});
