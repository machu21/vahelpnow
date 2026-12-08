export const DEPENDENT_RATINGS = [30, 40, 50, 60, 70, 80, 90, 100] as const;
export type DependentRating = (typeof DEPENDENT_RATINGS)[number];
export type Rating = 0 | 10 | 20 | DependentRating;

/** Rows exactly as VA publishes them for 30%–100%. "child" rows include one child. */
export const DEPENDENT_STATUSES = [
  "alone",
  "spouse",
  "spouse_1_parent",
  "spouse_2_parents",
  "1_parent",
  "2_parents",
  "child",
  "child_spouse",
  "child_spouse_1_parent",
  "child_spouse_2_parents",
  "child_1_parent",
  "child_2_parents",
] as const;
export type DependentStatus = (typeof DEPENDENT_STATUSES)[number];

export const STATUS_LABELS: Readonly<Record<DependentStatus, string>> = {
  alone: "Veteran alone",
  spouse: "With spouse",
  spouse_1_parent: "With spouse and 1 parent",
  spouse_2_parents: "With spouse and 2 parents",
  "1_parent": "With 1 parent",
  "2_parents": "With 2 parents",
  child: "With 1 child",
  child_spouse: "With 1 child and spouse",
  child_spouse_1_parent: "With 1 child, spouse and 1 parent",
  child_spouse_2_parents: "With 1 child, spouse and 2 parents",
  child_1_parent: "With 1 child and 1 parent",
  child_2_parents: "With 1 child and 2 parents",
};

/** A cell printed on VA's page that a reader should double-check (e.g. it breaks VA's own pattern). Shown wherever the amount appears. */
export interface RateCellNote {
  readonly rating: DependentRating;
  readonly status: DependentStatus;
  readonly note: string;
}

export interface RateTable {
  /** Calendar year VA uses to name the table, e.g. "2026 rates". */
  readonly year: number;
  readonly effectiveDate: string;
  readonly sourceUrl: string;
  /** When this data was copied from the source, and by whom it was checked. */
  readonly retrievedOn: string;
  readonly verifiedBy: string | null;
  readonly lowRatings: Readonly<Record<10 | 20, number>>;
  readonly byStatus: Readonly<Record<DependentRating, Readonly<Record<DependentStatus, number>>>>;
  readonly added: Readonly<
    Record<DependentRating, { readonly childUnder18: number; readonly childInSchool: number; readonly spouseAidAndAttendance: number }>
  >;
  /** Amounts copied as printed that need a caution. Never "correct" a number: copy it and explain here. */
  readonly cellNotes: readonly RateCellNote[];
}
