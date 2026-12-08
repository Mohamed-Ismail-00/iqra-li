const { parseDeadlines, parseDate } = require("../../src/services/analysis/deadlines");

describe("deadlines", () => {
  test("reads real dates, including Arabic-Indic digits", () => {
    expect(parseDate("2027-01-15").toISOString()).toBe("2027-01-15T00:00:00.000Z");
    expect(parseDate("٢٠٢٧-٠١-١٥").toISOString()).toBe("2027-01-15T00:00:00.000Z");
  });

  test("refuses dates that do not exist or are not dates", () => {
    expect(parseDate("2027-02-30")).toBeNull();
    expect(parseDate("15/1/2027")).toBeNull();
    expect(parseDate(null)).toBeNull();
  });

  test("a relative deadline is kept without a date and needs confirmation", () => {
    const [deadline] = parseDeadlines([
      { title: "ميعاد الطعن", date: null, relativeText: "خلال 40 يوم من الحكم", clauseId: "c3" },
    ]);
    expect(deadline).toEqual({
      title: "ميعاد الطعن",
      date: null,
      relativeText: "خلال 40 يوم من الحكم",
      needsConfirmation: true,
      clauseId: "c3",
    });
  });

  test("a dated deadline does not need confirmation; empty titles are dropped", () => {
    const result = parseDeadlines([
      { title: " دفع القسط ", date: "2027-03-01", relativeText: null, clauseId: "c1" },
      { title: "  ", date: "2027-03-01", relativeText: null, clauseId: "c2" },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("دفع القسط");
    expect(result[0].needsConfirmation).toBe(false);
  });
});
