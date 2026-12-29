import { CURRENT_RATES } from "@/content/rates/current";
import type { DependentRating } from "@/content/rates/types";
import { formatUsd } from "@/services/va-math";
import type { Guide, Source } from "@/types/domain";

/** Spread into every new page. A reviewer's sign-off replaces it with their slug, the date and `status: "reviewed"`. */
export const DRAFT = { status: "draft", reviewerSlug: null, reviewedOn: null } as const;

/** Spread into a page that a reviewer in `src/content/reviewers.ts` has approved. */
export const reviewedBy = (reviewerSlug: string, reviewedOn: string) => ({ status: "reviewed", reviewerSlug, reviewedOn }) as const;

type GuideInput = Omit<Guide, "sources"> & {
  /** Pages used only by the questions. Section sources are collected automatically. */
  readonly faqSources?: readonly Source[];
};

/** Builds the page's source list from its sections, so a section can't cite a page the list leaves out. */
export function defineGuide({ faqSources = [], ...guide }: GuideInput): Guide {
  const cited = [...guide.sections.flatMap((section) => section.sources), ...faqSources];
  return { ...guide, sources: [...new Map(cited.map((source) => [source.url, source])).values()] };
}

/** Monthly pay for a veteran alone, from the live rate table, so worked examples change with it. */
export const payAlone = (rating: DependentRating) => formatUsd(CURRENT_RATES.byStatus[rating].alone);
