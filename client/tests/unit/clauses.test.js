// Clause marks, highlight boxes and upload limits (P6-01, P6-02).
import { describe, expect, test } from "vitest";
import { clauseBox, clauseMark, countMarks, firstWords } from "../../src/utils/clauses";
import { checkFiles } from "../../src/utils/uploadRules";

const page = {
  number: 1,
  width: 1000,
  height: 2000,
  lines: [
    { text: "a", box: { x: 100, y: 200, w: 300, h: 40 } },
    { text: "b", box: { x: 50, y: 250, w: 500, h: 40 } },
    { text: "c", box: null },
  ],
};

describe("clauses", () => {
  test("uncertain wins over any severity, and none has no mark", () => {
    expect(clauseMark({ severity: "high", uncertain: true })).toBe("uncertain");
    expect(clauseMark({ severity: "medium", uncertain: false })).toBe("medium");
    expect(clauseMark({ severity: "none", uncertain: false })).toBeNull();
  });

  test("a clause box is the union of its lines' boxes, in percent of the page", () => {
    const box = clauseBox(page, { lineStart: 0, lineEnd: 1 });
    expect(box).toEqual({ left: 5, top: 10, width: 50, height: 4.5 });
  });

  test("lines without boxes give no highlight", () => {
    expect(clauseBox(page, { lineStart: 2, lineEnd: 2 })).toBeNull();
    expect(clauseBox(page, { lineStart: null, lineEnd: null })).toBeNull();
  });

  test("counts per mark and the first words", () => {
    const clauses = [
      { severity: "high" },
      { severity: "high", uncertain: true },
      { severity: "info" },
      { severity: "none" },
    ];
    expect(countMarks(clauses)).toEqual({ high: 1, medium: 0, info: 1, uncertain: 1 });
    expect(firstWords("one  two three", 2)).toBe("one two");
  });
});

describe("upload rules", () => {
  const photo = (size = 1000) => ({ type: "image/jpeg", size });
  const pdf = { type: "application/pdf", size: 1000 };

  test("photos or one PDF within the limits pass", () => {
    expect(checkFiles([photo(), photo()])).toBeNull();
    expect(checkFiles([pdf])).toBeNull();
  });

  test("a wrong type, a large file, a PDF with photos and six files are refused", () => {
    expect(checkFiles([{ type: "text/plain", size: 10 }])).toBe("BAD_FILE");
    expect(checkFiles([photo(9 * 1024 * 1024)])).toBe("TOO_LARGE");
    expect(checkFiles([pdf, photo()])).toBe("PDF_ALONE");
    expect(checkFiles(Array.from({ length: 6 }, () => photo()))).toBe("TOO_LARGE");
  });
});
