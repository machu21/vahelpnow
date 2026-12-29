import type { Reviewer } from "@/types/domain";

/**
 * People who review benefits content. Add the client's veteran or VA-accredited reviewer here
 * (with their consent and a way to verify the credential), then set `reviewerSlug`, `reviewedOn`
 * and `status: "reviewed"` on each guide they have checked.
 */
export const REVIEWERS: readonly Reviewer[] = [
  {
    slug: "jose-mendoza",
    name: "Jose Mendoza",
    credentials: "U.S. Navy veteran",
    bio: "U.S. Navy veteran who reviewed our guides to decision reviews, health care, the GI Bill, home loans and pensions.",
  },
];

export function getReviewer(slug: string | null): Reviewer | undefined {
  return slug ? REVIEWERS.find((reviewer) => reviewer.slug === slug) : undefined;
}
