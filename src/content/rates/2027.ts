import type { RateTable } from "./types";

/**
 * VA disability compensation rates, effective December 1, 2026 ("2027 rates" on VA.gov; page last updated
 * December 2, 2026). Copied verbatim from the source page on 2026-12-09 and read twice for the one cell that
 * breaks VA's own pattern (see cellNotes). Do not edit numbers by hand: re-copy from VA.gov and have the
 * reviewer set `verifiedBy`. tests/unit/va-math.test.ts checks every amount against last year's table.
 */
export const RATES_2027: RateTable = {
  year: 2027,
  effectiveDate: "2026-12-01",
  sourceUrl: "https://www.va.gov/disability/compensation-rates/veteran-rates/",
  retrievedOn: "2026-12-09",
  verifiedBy: null,
  lowRatings: { 10: 186.92, 20: 369.5 },
  byStatus: {
    30: { alone: 572.36, spouse: 640.36, spouse_1_parent: 694.36, spouse_2_parents: 748.36, "1_parent": 626.36, "2_parents": 680.36, child: 617.36, child_spouse: 690.36, child_spouse_1_parent: 744.36, child_spouse_2_parents: 798.36, child_1_parent: 671.36, child_2_parents: 725.36 },
    40: { alone: 824.49, spouse: 915.49, spouse_1_parent: 988.49, spouse_2_parents: 1061.49, "1_parent": 897.49, "2_parents": 970.49, child: 884.49, child_spouse: 981.49, child_spouse_1_parent: 1054.49, child_spouse_2_parents: 1127.49, child_1_parent: 957.49, child_2_parents: 1030.49 },
    50: { alone: 1173.68, spouse: 1286.68, spouse_1_parent: 1377.68, spouse_2_parents: 1468.68, "1_parent": 1264.68, "2_parents": 1355.68, child: 1249.68, child_spouse: 1370.68, child_spouse_1_parent: 1461.68, child_spouse_2_parents: 1552.68, child_1_parent: 1340.68, child_2_parents: 1431.68 },
    60: { alone: 1486.68, spouse: 1622.68, spouse_1_parent: 1731.68, spouse_2_parents: 1840.68, "1_parent": 1595.68, "2_parents": 1704.68, child: 1577.68, child_spouse: 1722.68, child_spouse_1_parent: 1831.68, child_spouse_2_parents: 1940.68, child_1_parent: 1686.68, child_2_parents: 1795.68 },
    70: { alone: 1873.55, spouse: 2032.55, spouse_1_parent: 2159.55, spouse_2_parents: 2286.55, "1_parent": 2000.55, "2_parents": 2127.55, child: 1979.55, child_spouse: 2148.55, child_spouse_1_parent: 2275.55, child_spouse_2_parents: 2402.55, child_1_parent: 2106.55, child_2_parents: 2233.55 },
    80: { alone: 2177.83, spouse: 2359.83, spouse_1_parent: 2505.83, spouse_2_parents: 2651.83, "1_parent": 2383.83, "2_parents": 2469.83, child: 2298.83, child_spouse: 2492.83, child_spouse_1_parent: 2638.83, child_spouse_2_parents: 2784.83, child_1_parent: 2444.83, child_2_parents: 2590.83 },
    90: { alone: 2447.34, spouse: 2651.34, spouse_1_parent: 2815.34, spouse_2_parents: 2979.34, "1_parent": 2611.34, "2_parents": 2775.34, child: 2583.34, child_spouse: 2801.34, child_spouse_1_parent: 2965.34, child_spouse_2_parents: 3129.34, child_1_parent: 2747.34, child_2_parents: 2911.34 },
    100: { alone: 4080.37, spouse: 4307.87, spouse_1_parent: 4490.45, spouse_2_parents: 4673.03, "1_parent": 4262.95, "2_parents": 4445.53, child: 4232.51, child_spouse: 4474.47, child_spouse_1_parent: 4657.05, child_spouse_2_parents: 4839.63, child_1_parent: 4415.09, child_2_parents: 4597.67 },
  },
  added: {
    30: { childUnder18: 33, childInSchool: 109, spouseAidAndAttendance: 62 },
    40: { childUnder18: 45, childInSchool: 146, spouseAidAndAttendance: 83 },
    50: { childUnder18: 56, childInSchool: 182, spouseAidAndAttendance: 105 },
    60: { childUnder18: 67, childInSchool: 219, spouseAidAndAttendance: 125 },
    70: { childUnder18: 79, childInSchool: 255, spouseAidAndAttendance: 146 },
    80: { childUnder18: 90, childInSchool: 292, spouseAidAndAttendance: 166 },
    90: { childUnder18: 101, childInSchool: 328, spouseAidAndAttendance: 188 },
    100: { childUnder18: 113.04, childInSchool: 365.14, spouseAidAndAttendance: 208.66 },
  },
  cellNotes: [
    {
      rating: 80,
      status: "1_parent",
      // Two separate reads of VA.gov on 2026-12-09 both showed 2,383.83. Every other 80% row adds $146 per parent.
      note: "This is the amount VA's table shows for 80% with 1 parent. It doesn't follow the $146-per-parent pattern in VA's other 80% rows, so check your award letter or ask VA before relying on it.",
    },
  ],
};
