import { DEPENDENT_RATINGS, type DependentRating, type DependentStatus, type Rating, type RateTable } from "@/content/rates/types";

/**
 * Combined disability rating, as VA explains it on
 * https://www.va.gov/disability/about-disability-ratings/ (whole person method):
 * - order ratings from highest to lowest;
 * - combine pairwise: each next rating applies only to the remaining "efficiency";
 * - each intermediate combined value is a whole number, as in VA's combined ratings table;
 * - round only the final value to the nearest 10 (ending in 1–4 down, 5–9 up).
 * The bilateral factor is not applied (see BILATERAL_NOTE).
 */
export function combineRatings(ratings: readonly number[]): { readonly exact: number; readonly combined: Rating } {
  for (const rating of ratings) {
    if (!Number.isInteger(rating) || rating < 0 || rating > 100 || rating % 10 !== 0) {
      throw new RangeError("Each rating must be 0–100 in steps of 10.");
    }
  }
  const ordered = [...ratings].filter((rating) => rating > 0).sort((a, b) => b - a);
  if (ordered.length === 0) return { exact: 0, combined: 0 };

  let combined = ordered[0] ?? 0;
  for (const next of ordered.slice(1)) {
    combined = Math.round(combined + (next * (100 - combined)) / 100);
  }
  const rounded = Math.min(100, Math.floor((combined + 5) / 10) * 10) as Rating;
  return { exact: combined, combined: rounded };
}

export const BILATERAL_NOTE =
  "If you have rated conditions affecting both arms, both legs, or paired muscles, VA may add a bilateral factor that this estimate does not include.";

export interface Household {
  readonly spouse: boolean;
  readonly spouseAidAndAttendance: boolean;
  readonly parents: 0 | 1 | 2;
  readonly childrenUnder18: number;
  readonly childrenInSchool: number;
}

export interface PaymentEstimate {
  readonly monthly: number;
  readonly lines: readonly { readonly label: string; readonly amount: number }[];
  readonly notes: readonly string[];
}

const isDependentRating = (rating: Rating): rating is DependentRating => rating >= 30;

function statusFor(household: Household): DependentStatus {
  const hasChild = household.childrenUnder18 + household.childrenInSchool > 0;
  const parents = household.parents === 1 ? "1_parent" : household.parents === 2 ? "2_parents" : null;
  if (hasChild) {
    if (household.spouse) return parents ? (`child_spouse_${parents}` as DependentStatus) : "child_spouse";
    return parents ? (`child_${parents}` as DependentStatus) : "child";
  }
  if (household.spouse) return parents ? (`spouse_${parents}` as DependentStatus) : "spouse";
  return parents ?? "alone";
}

const cents = (value: number) => Math.round(value * 100) / 100;

/** The caution attached to one cell of VA's table, if any. */
export function cellNote(table: RateTable, rating: DependentRating, status: DependentStatus): string | undefined {
  return table.cellNotes.find((entry) => entry.rating === rating && entry.status === status)?.note;
}

/** Monthly payment estimate from a published VA rate table. */
export function estimateMonthlyPayment(rating: Rating, household: Household, table: RateTable): PaymentEstimate {
  const counts = [household.childrenUnder18, household.childrenInSchool];
  if (counts.some((count) => !Number.isInteger(count) || count < 0 || count > 20)) {
    throw new RangeError("Children counts must be whole numbers from 0 to 20.");
  }

  if (rating === 0) {
    return { monthly: 0, lines: [], notes: ["A 0% rating means service connection without a monthly payment."] };
  }
  if (!isDependentRating(rating)) {
    return {
      monthly: table.lowRatings[rating],
      lines: [{ label: `${rating}% rating`, amount: table.lowRatings[rating] }],
      notes: ["At 10% and 20%, VA does not add amounts for dependents."],
    };
  }

  const status = statusFor(household);
  const base = table.byStatus[rating][status];
  const added = table.added[rating];
  const lines: { label: string; amount: number }[] = [{ label: `${rating}% base rate for your household`, amount: base }];
  const notes: string[] = [];
  const caution = cellNote(table, rating, status);
  if (caution) notes.push(caution);

  // The base "with 1 child" rate covers one child. Count it as a child under 18 when there is one.
  const firstIsUnder18 = household.childrenUnder18 > 0;
  const extraUnder18 = firstIsUnder18 ? household.childrenUnder18 - 1 : 0;
  const extraInSchool = firstIsUnder18 ? household.childrenInSchool : Math.max(0, household.childrenInSchool - 1);
  if (!firstIsUnder18 && household.childrenInSchool > 0) {
    notes.push("Your first child is counted at the base child rate. If that child is 18–23 and in school, VA's actual amount may differ.");
  }
  if (extraUnder18 > 0) lines.push({ label: `${extraUnder18} additional child${extraUnder18 > 1 ? "ren" : ""} under 18`, amount: cents(extraUnder18 * added.childUnder18) });
  if (extraInSchool > 0) {
    lines.push({ label: `${extraInSchool} additional child${extraInSchool > 1 ? "ren" : ""} over 18 in school`, amount: cents(extraInSchool * added.childInSchool) });
  }
  if (household.spouse && household.spouseAidAndAttendance) lines.push({ label: "Spouse receiving Aid and Attendance", amount: added.spouseAidAndAttendance });

  return { monthly: cents(lines.reduce((total, line) => total + line.amount, 0)), lines, notes };
}

/** VA's monthly amount for a veteran with no dependents at each rating from 10% to 100%, as published. */
export function veteranAloneRates(table: RateTable): readonly { readonly rating: Exclude<Rating, 0>; readonly monthly: number }[] {
  return [
    { rating: 10, monthly: table.lowRatings[10] },
    { rating: 20, monthly: table.lowRatings[20] },
    ...DEPENDENT_RATINGS.map((rating) => ({ rating, monthly: table.byStatus[rating].alone })),
  ];
}

export function formatUsd(value: number, { cents: showCents = true }: { cents?: boolean } = {}): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(value);
}
