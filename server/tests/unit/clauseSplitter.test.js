const { splitClauses, isClauseStart } = require("../../src/services/analysis/clauseSplitter");

describe("clauseSplitter", () => {
  test("splits on «البند» and keeps the preamble as the first clause", () => {
    const lines = [
      "عقد إيجار شقة",
      "إنه في يوم الأحد تحرر هذا العقد",
      "البند الأول",
      "مدة الإيجار سنة واحدة",
      "",
      "البند الثاني",
      "القيمة الإيجارية 5000 جنيه",
    ];
    const clauses = splitClauses(lines);
    expect(clauses).toHaveLength(3);
    expect(clauses[0]).toEqual({
      clauseId: "c1",
      lineStart: 0,
      lineEnd: 1,
      text: "عقد إيجار شقة\nإنه في يوم الأحد تحرر هذا العقد",
    });
    expect(clauses[1]).toMatchObject({ clauseId: "c2", lineStart: 2, lineEnd: 3 });
    expect(clauses[2]).toMatchObject({ clauseId: "c3", lineStart: 5, lineEnd: 6 });
  });

  test("splits on Arabic ordinals with and without tanween", () => {
    const lines = ["أولاً: الطرف الأول", "ثانيا - الطرف الثاني", "ثالثًا الالتزامات", "رابعا:"];
    expect(splitClauses(lines).map((c) => c.lineStart)).toEqual([0, 1, 2, 3]);
  });

  test("splits on Western and Arabic-Indic numerals and bullets", () => {
    const lines = ["مقدمة", "1- يلتزم المستأجر", "٢) يدفع الإيجار", "(3) الصيانة", "• بند فرعي", "- آخر"];
    expect(splitClauses(lines)).toHaveLength(6);
  });

  test("does not split on dates, decimals, blanks or ordinary words", () => {
    expect(isClauseStart("15/3/2025 تاريخ التحرير")).toBe(false);
    expect(isClauseStart("1.5 مليون جنيه")).toBe(false);
    expect(isClauseStart("--------- الموافق")).toBe(false);
    expect(isClauseStart("أولاد الطرف الأول")).toBe(false);
    expect(isClauseStart("أول مرة")).toBe(false);
    expect(isClauseStart("بنده الأخير")).toBe(false);
  });

  test("reads headings through Markdown marks and tatweel", () => {
    expect(isClauseStart("## البند الأول")).toBe(true);
    expect(isClauseStart("**المادة 3**")).toBe(true);
    expect(isClauseStart("البنـــد الثالث")).toBe(true);
  });

  test("text without headings is one clause; empty input gives none", () => {
    const clauses = splitClauses(["سطر أول", "سطر ثاني"]);
    expect(clauses).toHaveLength(1);
    expect(clauses[0]).toMatchObject({ lineStart: 0, lineEnd: 1 });
    expect(splitClauses([])).toEqual([]);
    expect(splitClauses(["", "  "])).toEqual([]);
  });
});
