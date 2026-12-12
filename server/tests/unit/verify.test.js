const { verifyAnalysis, checkShape } = require("../../src/services/analysis/verify");

const clauses = [
  { clauseId: "c1", text: "البند الأول: مدة العقد سنة تبدأ من أول يناير." },
  { clauseId: "c2", text: "البند الثاني: يلتزم المستأجر بغرامة تأخير 500 جنيه عن كل شهر." },
];

function answer(clauseEntries, extra = {}) {
  return {
    summary: "عقد إيجار لمدة سنة.",
    obligations: ["دفع الإيجار"],
    deadlines: [],
    clauses: clauseEntries,
    ...extra,
  };
}

const lateFee = {
  clauseId: "c2",
  plain: "لو اتأخرت تدفع «غرامة تأخير 500 جنيه».",
  whyRisky: "مبلغ بيزيد كل شهر.",
  whatToDo: "اتفق على مهلة.",
  categories: ["late_fee"],
  severity: "high",
};

describe("verify", () => {
  test("a wrong shape is rejected", () => {
    expect(() => checkShape({ summary: "x" })).toThrow("expected shape");
    expect(() => checkShape(null)).toThrow();
  });

  test("unknown clause ids, unknown categories and bad severities are cleaned", () => {
    const raw = answer([
      { ...lateFee, categories: ["late_fee", "made_up"] },
      { clauseId: "c9", plain: "x", whyRisky: "", whatToDo: "", categories: [], severity: "none" },
      { clauseId: "c1", plain: "مدة سنة", whyRisky: "", whatToDo: "", categories: [], severity: "huge" },
    ]);

    const result = verifyAnalysis(raw, clauses);

    expect(Object.keys(result.clauses).sort()).toEqual(["c1", "c2"]);
    expect(result.clauses.c2.categories).toEqual(["late_fee"]);
    expect(result.clauses.c1.severity).toBe("none");
    expect(result.clauses.c2.uncertain).toBe(false);
  });

  test("a quote that is not in the clause makes it uncertain", () => {
    const raw = answer([{ ...lateFee, plain: "فيه «غرامة 900 جنيه يوميا»." }]);
    expect(verifyAnalysis(raw, clauses).clauses.c2.uncertain).toBe(true);
  });

  test("Model B and Gemini disagreeing makes a clause uncertain", () => {
    const raw = answer([lateFee]);
    expect(verifyAnalysis(raw, clauses, { c2: ["late_fee"] }).clauses.c2.uncertain).toBe(false);
    expect(verifyAnalysis(raw, clauses, { c2: [] }).clauses.c2.uncertain).toBe(true);
    expect(verifyAnalysis(raw, clauses, { c2: ["guarantor"] }).clauses.c2.uncertain).toBe(true);
  });

  test("deadlines pointing to a missing clause are dropped", () => {
    const raw = answer([], {
      deadlines: [
        { title: "دفع الإيجار", date: "2027-01-01", relativeText: null, clauseId: "c1" },
        { title: "x", date: null, relativeText: null, clauseId: "c7" },
      ],
    });
    expect(verifyAnalysis(raw, clauses).deadlines).toHaveLength(1);
  });
});
