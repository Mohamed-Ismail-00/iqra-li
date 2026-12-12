import { describe, expect, test } from "vitest";
import ar from "../../src/i18n/ar.json";
import en from "../../src/i18n/en.json";
import { translate, errorMessage, formatNumber, formatDate } from "../../src/i18n";

// "a.b.c" for every text in a dictionary.
function keysOf(node, prefix = "") {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [prefix + key] : keysOf(value, `${prefix}${key}.`),
  );
}

describe("i18n", () => {
  test("ar.json and en.json have exactly the same keys", () => {
    expect(keysOf(ar).sort()).toEqual(keysOf(en).sort());
  });

  test("no text is empty", () => {
    for (const dictionary of [ar, en]) {
      for (const key of keysOf(dictionary)) {
        expect(translate(dictionary === ar ? "ar" : "en", key).trim()).not.toBe("");
      }
    }
  });

  test("fills parameters and shows a missing key as itself", () => {
    expect(translate("en", "pagination.pageOf", { page: 2, total: 5 })).toBe("Page 2 of 5");
    expect(translate("ar", "pagination.pageOf", { page: 2, total: 5 })).toBe("صفحة 2 من 5");
    expect(translate("en", "nothing.here")).toBe("nothing.here");
  });

  test("an unknown error code gets the generic message", () => {
    expect(errorMessage("en", "EMAIL_TAKEN")).toMatch(/already has an account/);
    expect(errorMessage("en", "SOMETHING_NEW")).toBe(en.errors.UNKNOWN);
  });

  test("numbers and dates use Western digits in Arabic too", () => {
    expect(formatNumber("ar", 1234)).toMatch(/^1.?234$/);
    expect(formatDate("ar", "2027-01-31")).toMatch(/31/);
    expect(formatDate("en", "2027-01-31")).toBe("31 Jan 2027");
  });
});
