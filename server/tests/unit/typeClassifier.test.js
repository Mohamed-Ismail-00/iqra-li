const { classifyType, prepareText } = require("../../src/services/analysis/typeClassifier");
const parity = require("../fixtures/type-parity.json");

describe("typeClassifier", () => {
  test("parity: JavaScript matches scikit-learn on 20 texts (difference < 1e-6)", () => {
    expect(parity.texts).toHaveLength(20);
    let maxDiff = 0;
    parity.texts.forEach((text, i) => {
      const { probabilities } = classifyType(text);
      parity.classes.forEach((type, k) => {
        maxDiff = Math.max(maxDiff, Math.abs(probabilities[type] - parity.probabilities[i][k]));
      });
    });
    expect(maxDiff).toBeLessThan(1e-6);
  });

  test("returns the most likely type with its confidence", () => {
    const result = classifyType("عقد إيجار شقة بين المؤجر والمستأجر");
    expect(parity.classes).toContain(result.type);
    expect(result.confidence).toBe(Math.max(...Object.values(result.probabilities)));
    const total = Object.values(result.probabilities).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1, 10);
  });

  test("prepareText removes diacritics and tatweel, unifies letters and digits", () => {
    expect(prepareText("عَقْدُ إيجـــار  رقم ٥٠ Rent", 4000)).toBe("عقد ايجار رقم 00 rent");
    expect(prepareText("مدرسة على", 4000)).toBe("مدرسه علي");
    expect(prepareText("abcdef", 3)).toBe("abc");
  });
});
