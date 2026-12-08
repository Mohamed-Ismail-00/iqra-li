const { checkPageText } = require("../../src/services/analysis/pdfText");

const GOOD = "يلتزم المستأجر بدفع القيمة الإيجارية في أول كل شهر، وفي حالة التأخير يحق للمؤجر فسخ العقد.";

describe("pdfText.checkPageText", () => {
  test("a normal Arabic page is sound", () => {
    const result = checkPageText(GOOD);
    expect(result.sound).toBe(true);
    expect(result.arabicLetters).toBeGreaterThanOrEqual(30);
  });

  test("fewer than 30 Arabic letters is not sound (English-only or empty page)", () => {
    expect(checkPageText("Customer name: Signature:").sound).toBe(false);
    expect(checkPageText("").sound).toBe(false);
  });

  test("garbled glyph codes over 5% are not sound", () => {
    const garbled = GOOD + "\uE001\uE002\uE003\uE004\uE005\uE006\uE007\uE008";
    const result = checkPageText(garbled);
    expect(result.garbledRatio).toBeGreaterThan(0.05);
    expect(result.sound).toBe(false);
  });

  test("a swapped lam-alef at the start of a word is not sound", () => {
    const swapped = GOOD + " وفقا لألحكام";
    expect(checkPageText(GOOD + " األحكام").swappedLamAlef).toBe(true);
    expect(checkPageText(GOOD + " االستثمار").sound).toBe(false);
    expect(checkPageText(swapped).swappedLamAlef).toBe(false);
  });

  test("presentation-form letters count after NFKC", () => {
    const presentation = "\uFEDF\uFEE8\uFEAA".repeat(12); // lam, noon, dal glyph forms
    expect(checkPageText(presentation).arabicLetters).toBe(36);
  });
});
