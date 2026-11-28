import type { Reviewer } from "@/types/domain";

/**
 * People who review benefits content. Add the client's veteran or VA-accredited reviewer here
 * (with their consent and a way to verify the credential), then set `reviewerSlug`, `reviewedOn`
 * and `status: "reviewed"` on each guide they have checked.
 */
export const REVIEWERS: readonly Reviewer[] = [];

export function getReviewer(slug: string | null): Reviewer | undefined {
  return slug ? REVIEWERS.find((reviewer) => reviewer.slug === slug) : undefined;
}
