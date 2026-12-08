import type { RateTable } from "./types";

/**
 * VA disability compensation rates, effective December 1, 2025 ("2026 rates").
 * Copied verbatim from the source page on 2026-11-26. Do not edit numbers by hand:
 * re-copy from VA.gov and have the reviewer set `verifiedBy`. Superseded by 2027.ts (effective December 1, 2026);
 * kept for history and as the baseline the 2027 table is checked against.
 */
export const RATES_2026: RateTable = {
  year: 2026,
  effectiveDate: "2025-12-01",
  sourceUrl: "https://www.va.gov/disability/compensation-rates/veteran-rates/",
  retrievedOn: "2026-11-26",
  verifiedBy: null,
  lowRatings: { 10: 180.42, 20: 356.66 },
  byStatus: {
    30: { alone: 552.47, spouse: 617.47, spouse_1_parent: 669.47, spouse_2_parents: 721.47, "1_parent": 604.47, "2_parents": 656.47, child: 596.47, child_spouse: 666.47, child_spouse_1_parent: 718.47, child_spouse_2_parents: 770.47, child_1_parent: 648.47, child_2_parents: 700.47 },
    40: { alone: 795.84, spouse: 882.84, spouse_1_parent: 952.84, spouse_2_parents: 1022.84, "1_parent": 865.84, "2_parents": 935.84, child: 853.84, child_spouse: 947.84, child_spouse_1_parent: 1017.84, child_spouse_2_parents: 1087.84, child_1_parent: 923.84, child_2_parents: 993.84 },
    50: { alone: 1132.9, spouse: 1241.9, spouse_1_parent: 1329.9, spouse_2_parents: 1417.9, "1_parent": 1220.9, "2_parents": 1308.9, child: 1205.9, child_spouse: 1322.9, child_spouse_1_parent: 1410.9, child_spouse_2_parents: 1498.9, child_1_parent: 1293.9, child_2_parents: 1381.9 },
    60: { alone: 1435.02, spouse: 1566.02, spouse_1_parent: 1671.02, spouse_2_parents: 1776.02, "1_parent": 1540.02, "2_parents": 1645.02, child: 1523.02, child_spouse: 1663.02, child_spouse_1_parent: 1768.02, child_spouse_2_parents: 1873.02, child_1_parent: 1628.02, child_2_parents: 1733.02 },
    70: { alone: 1808.45, spouse: 1961.45, spouse_1_parent: 2084.45, spouse_2_parents: 2207.45, "1_parent": 1931.45, "2_parents": 2054.45, child: 1910.45, child_spouse: 2074.45, child_spouse_1_parent: 2197.45, child_spouse_2_parents: 2320.45, child_1_parent: 2033.45, child_2_parents: 2156.45 },
    80: { alone: 2102.15, spouse: 2277.15, spouse_1_parent: 2417.15, spouse_2_parents: 2557.15, "1_parent": 2242.15, "2_parents": 2382.15, child: 2219.15, child_spouse: 2406.15, child_spouse_1_parent: 2546.15, child_spouse_2_parents: 2686.15, child_1_parent: 2359.15, child_2_parents: 2499.15 },
    90: { alone: 2362.3, spouse: 2559.3, spouse_1_parent: 2717.3, spouse_2_parents: 2875.3, "1_parent": 2520.3, "2_parents": 2678.3, child: 2494.3, child_spouse: 2704.3, child_spouse_1_parent: 2862.3, child_spouse_2_parents: 3020.3, child_1_parent: 2652.3, child_2_parents: 2810.3 },
    100: { alone: 3938.58, spouse: 4158.17, spouse_1_parent: 4334.41, spouse_2_parents: 4510.65, "1_parent": 4114.82, "2_parents": 4291.06, child: 4085.43, child_spouse: 4318.99, child_spouse_1_parent: 4495.23, child_spouse_2_parents: 4671.47, child_1_parent: 4261.67, child_2_parents: 4437.91 },
  },
  added: {
    30: { childUnder18: 32, childInSchool: 105, spouseAidAndAttendance: 61 },
    40: { childUnder18: 43, childInSchool: 140, spouseAidAndAttendance: 81 },
    50: { childUnder18: 54, childInSchool: 176, spouseAidAndAttendance: 101 },
    60: { childUnder18: 65, childInSchool: 211, spouseAidAndAttendance: 121 },
    70: { childUnder18: 76, childInSchool: 246, spouseAidAndAttendance: 141 },
    80: { childUnder18: 87, childInSchool: 281, spouseAidAndAttendance: 161 },
    90: { childUnder18: 98, childInSchool: 317, spouseAidAndAttendance: 181 },
    100: { childUnder18: 109.11, childInSchool: 352.45, spouseAidAndAttendance: 201.41 },
  },
  cellNotes: [],
};
