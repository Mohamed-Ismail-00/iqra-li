const { redact } = require("../../src/services/analysis/redact");

describe("redact", () => {
  test("hides a national id in Western and Arabic-Indic digits", () => {
    expect(redact("الرقم القومي 29801011234567 للمستأجر")).toBe("الرقم القومي [NATIONAL_ID] للمستأجر");
    expect(redact("رقم قومي ٢٩٨٠١٠١١٢٣٤٥٦٧")).toBe("رقم قومي [NATIONAL_ID]");
  });

  test("hides Egyptian mobile numbers with or without +20 and spaces", () => {
    expect(redact("موبايل 01012345678")).toBe("موبايل [PHONE]");
    expect(redact("call +20 1123456789 now")).toBe("call [PHONE] now");
    expect(redact("ت: 0122-345-6789")).toBe("ت: [PHONE]");
  });

  test("hides IBAN, account numbers and emails", () => {
    expect(redact("IBAN EG380019000500000000263180002")).toBe("IBAN [IBAN]");
    expect(redact("حساب رقم 1234 5678 9012 3456")).toBe("حساب رقم [ACCOUNT]");
    expect(redact("mail: ahmed.ali@example.com")).toBe("mail: [EMAIL]");
  });

  test("keeps dates, amounts and clause numbers", () => {
    const text = "البند 3: يدفع 5000 جنيه شهريا من 2026-01-15 لمدة 12 شهر";
    expect(redact(text)).toBe(text);
  });
});
