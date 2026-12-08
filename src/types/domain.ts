import type { ImageSlotKey } from "@/content/images";

export interface Source {
  readonly title: string;
  readonly url: string;
}

export type BenefitCategory = "disability" | "health-care" | "education" | "housing" | "claims" | "appeals";

export interface GuideSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

/**
 * A benefit hub (`kind: "benefit"`, served at /benefits/[slug]) or a how-to guide
 * (`kind: "guide"`, served at /guides/[slug]). YMYL content: every page carries sources,
 * a review status and dates. Only `status: "reviewed"` pages are indexed, listed in the
 * sitemap, or used by the assistant.
 */
export interface Guide {
  readonly slug: string;
  readonly kind: "benefit" | "guide";
  readonly title: string;
  readonly summary: string;
  readonly category: BenefitCategory;
  readonly image?: ImageSlotKey;
  readonly sections: readonly GuideSection[];
  readonly faqs: readonly { readonly question: string; readonly answer: string }[];
  readonly sources: readonly Source[];
  readonly related: readonly string[];
  readonly status: "draft" | "reviewed";
  /** Slug in src/content/reviewers.ts. Required when status is "reviewed". */
  readonly reviewerSlug: string | null;
  readonly reviewedOn: string | null;
  /** First written (ISO date). Article `datePublished`; never changes after creation. */
  readonly publishedOn: string;
  readonly updatedOn: string;
}

export interface Reviewer {
  readonly slug: string;
  readonly name: string;
  /** e.g. "VA-accredited claims agent", "U.S. Army veteran, VSO service officer". */
  readonly credentials: string;
  readonly bio: string;
  /** Public accreditation lookup or profile URL, when one exists. */
  readonly verificationUrl?: string;
}

export interface DocumentPage {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly updatedOn: string;
  readonly sections: readonly GuideSection[];
}
