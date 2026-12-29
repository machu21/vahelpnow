import { describe, expect, it } from "vitest";
import { RATES_2026 } from "@/content/rates/2026";
import { RATES_2027 } from "@/content/rates/2027";
import { PRIMARY_NAV } from "@/content/navigation";
import { CURRENT_RATES } from "@/content/rates/current";
import { DEPENDENT_RATINGS, DEPENDENT_STATUSES } from "@/content/rates/types";
import { cellNote, combineRatings, estimateMonthlyPayment, formatUsd, veteranAloneRates, type Household } from "@/services/va-math";

const alone: Household = { spouse: false, spouseAidAndAttendance: false, parents: 0, childrenUnder18: 0, childrenInSchool: 0 };

describe("combineRatings (VA whole person method)", () => {
  it.each([
    // Worked examples from https://www.va.gov/disability/about-disability-ratings/
    [[50, 30], 65, 70],
    [[50, 30, 10], 69, 70],
    [[10, 10], 19, 20],
    // Order of entry does not matter.
    [[30, 50], 65, 70],
    [[60, 40, 20], 81, 80],
    [[100, 50], 100, 100],
    [[40], 40, 40],
    [[], 0, 0],
    [[0, 0], 0, 0],
  ])("combines %j to %i, rounded %i", (ratings, exact, combined) => {
    expect(combineRatings(ratings)).toEqual({ exact, combined });
  });

  it("rounds values ending in 5 up and 1–4 down", () => {
    expect(combineRatings([50, 30]).combined).toBe(70); // 65
    expect(combineRatings([40, 10]).combined).toBe(50); // 46
    expect(combineRatings([30, 10]).combined).toBe(40); // 37
    expect(combineRatings([20, 10]).combined).toBe(30); // 28
    expect(combineRatings([10, 10, 10]).combined).toBe(30); // 27 (19 then 27.1 -> 27)
  });

  it("never exceeds 100 with many high ratings", () => {
    expect(combineRatings([90, 90, 90, 90, 90]).combined).toBe(100);
  });

  it("rejects ratings that are not 0–100 in steps of 10", () => {
    expect(() => combineRatings([15])).toThrow(RangeError);
    expect(() => combineRatings([110])).toThrow(RangeError);
    expect(() => combineRatings([-10])).toThrow(RangeError);
  });
});

describe("estimateMonthlyPayment (2026 rates)", () => {
  it("uses the flat rate at 10% and 20% regardless of dependents", () => {
    expect(estimateMonthlyPayment(10, alone, RATES_2026).monthly).toBe(180.42);
    expect(estimateMonthlyPayment(20, { ...alone, spouse: true, childrenUnder18: 3 }, RATES_2026).monthly).toBe(356.66);
  });

  it("returns 0 for a 0% rating", () => {
    expect(estimateMonthlyPayment(0, alone, RATES_2026).monthly).toBe(0);
  });

  it.each([
    [70, { ...alone, spouse: true }, 1961.45],
    [100, alone, 3938.58],
    [30, { ...alone, parents: 2 as const }, 656.47],
    [50, { ...alone, spouse: true, childrenUnder18: 1 }, 1322.9],
  ])("matches VA's published row for %i%% %j", (rating, household, expected) => {
    expect(estimateMonthlyPayment(rating as 30 | 50 | 70 | 100, household, RATES_2026).monthly).toBe(expected);
  });

  it("adds each additional child and Aid and Attendance from the added-amounts table", () => {
    // 100%, spouse + 1 child base 4318.99; +2 more children under 18 at 109.11; +1 school child 352.45; + A&A 201.41
    const result = estimateMonthlyPayment(100, { spouse: true, spouseAidAndAttendance: true, parents: 0, childrenUnder18: 3, childrenInSchool: 1 }, RATES_2026);
    expect(result.monthly).toBe(Math.round((4318.99 + 2 * 109.11 + 352.45 + 201.41) * 100) / 100);
    expect(result.lines).toHaveLength(4);
  });

  it("flags the approximation when the only children are in school", () => {
    const result = estimateMonthlyPayment(60, { ...alone, childrenInSchool: 2 }, RATES_2026);
    expect(result.monthly).toBe(Math.round((1523.02 + 211) * 100) / 100);
    expect(result.notes.join(" ")).toMatch(/may differ/);
  });

  it("ignores Aid and Attendance without a spouse", () => {
    expect(estimateMonthlyPayment(70, { ...alone, spouseAidAndAttendance: true }, RATES_2026).monthly).toBe(1808.45);
  });

  it("rejects invalid child counts", () => {
    expect(() => estimateMonthlyPayment(50, { ...alone, childrenUnder18: -1 }, RATES_2026)).toThrow(RangeError);
    expect(() => estimateMonthlyPayment(50, { ...alone, childrenUnder18: 1.5 }, RATES_2026)).toThrow(RangeError);
  });
});

describe.each([
  ["2026", RATES_2026, "2025-12-01"],
  ["2027", RATES_2027, "2026-12-01"],
] as const)("rate table integrity: %s rates", (_year, table, effectiveDate) => {
  it("is dated and sourced from VA.gov", () => {
    expect(table.effectiveDate).toBe(effectiveDate);
    expect(table.sourceUrl).toMatch(/^https:\/\/www\.va\.gov\//);
  });

  it("pays more at every higher rating, for every household row", () => {
    for (const status of DEPENDENT_STATUSES) {
      const amounts = DEPENDENT_RATINGS.map((rating) => table.byStatus[rating][status]);
      expect([...amounts].sort((a, b) => a - b)).toEqual(amounts);
    }
    expect(table.lowRatings[10]).toBeLessThan(table.lowRatings[20]);
    expect(table.lowRatings[20]).toBeLessThan(table.byStatus[30].alone);
  });

  it("pays more with each added dependent within a rating", () => {
    for (const rating of DEPENDENT_RATINGS) {
      const row = table.byStatus[rating];
      expect(row.spouse).toBeGreaterThan(row.alone);
      expect(row.spouse_2_parents).toBeGreaterThan(row.spouse_1_parent);
      expect(row.child_spouse).toBeGreaterThan(row.child);
    }
  });
});

describe("2027 rates against 2026 (transcription check)", () => {
  // VA raises every amount by the same cost-of-living percentage. Derive it from the 100% veteran-alone row and
  // check every other amount: a mistyped digit shows up as an outlier. Whole-dollar increments add rounding, so
  // the tolerance is $3. Any outlier must be a cell VA itself prints that way, carrying a note.
  const factor = RATES_2027.byStatus[100].alone / RATES_2026.byStatus[100].alone;
  const near = (next: number, last: number) => Math.abs(next - last * factor) <= 3;

  it("is the current table", () => {
    expect(CURRENT_RATES).toBe(RATES_2027);
    // The menu label is typed by hand: it must name the same year.
    expect(PRIMARY_NAV.find((item) => item.href === "/rates/disability-compensation")?.label).toBe(`${CURRENT_RATES.year} rates`);
  });

  it("raises every amount by the same percentage, apart from noted cells", () => {
    expect(near(RATES_2027.lowRatings[10], RATES_2026.lowRatings[10])).toBe(true);
    expect(near(RATES_2027.lowRatings[20], RATES_2026.lowRatings[20])).toBe(true);
    for (const rating of DEPENDENT_RATINGS) {
      for (const status of DEPENDENT_STATUSES) {
        const fits = near(RATES_2027.byStatus[rating][status], RATES_2026.byStatus[rating][status]);
        // A noted cell that now fits means VA fixed its table: re-copy it and drop the note.
        expect(fits, `${rating}% ${status}`).toBe(cellNote(RATES_2027, rating, status) === undefined);
      }
      for (const key of ["childUnder18", "childInSchool", "spouseAidAndAttendance"] as const) {
        expect(near(RATES_2027.added[rating][key], RATES_2026.added[rating][key]), `${rating}% ${key}`).toBe(true);
      }
    }
  });

  it("uses the amount VA corrected for 80% with 1 parent, with no caution left", () => {
    // VA first printed 2,383.83, then corrected it. Every 80% row adds $146 per parent.
    expect(estimateMonthlyPayment(80, { ...alone, parents: 1 }, RATES_2027)).toMatchObject({ monthly: 2323.83, notes: [] });
    expect(RATES_2027.cellNotes).toEqual([]);
  });

  it("shows the caution with any estimate that uses a noted cell", () => {
    const noted = { ...RATES_2027, cellNotes: [{ rating: 80, status: "1_parent", note: "Check this amount with VA." }] } as const;
    expect(estimateMonthlyPayment(80, { ...alone, parents: 1 }, noted).notes).toContain("Check this amount with VA.");
    expect(estimateMonthlyPayment(80, alone, noted).notes).toEqual([]);
  });
});

describe("formatUsd", () => {
  it("formats with and without cents", () => {
    expect(formatUsd(1961.45)).toBe("$1,961.45");
    expect(formatUsd(3938.58, { cents: false })).toBe("$3,939");
  });
});

describe("veteranAloneRates", () => {
  it("lists VA's no-dependent amounts from 10% to 100%", () => {
    const rows = veteranAloneRates(RATES_2026);
    expect(rows.map((row) => row.rating)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(rows[0]).toEqual({ rating: 10, monthly: 180.42 });
    expect(rows.at(-1)).toEqual({ rating: 100, monthly: 3938.58 });
  });

  it("matches the calculator's estimate for a veteran alone", () => {
    for (const row of veteranAloneRates(RATES_2026)) {
      expect(estimateMonthlyPayment(row.rating, alone, RATES_2026).monthly).toBe(row.monthly);
    }
  });
});
