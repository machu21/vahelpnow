import type { ImageSlotKey } from "@/content/images";

export interface Source {
  readonly title: string;
  readonly url: string;
}

export type BenefitCategory = "disability" | "health-care" | "education" | "housing" | "pension" | "claims" | "appeals";

export interface DocumentSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface GuideTable {
  readonly caption: string;
  /** The first column names the row; every row has one cell per column. */
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

/**
 * One section of a guide. Rendered in this order: paragraphs, steps, bullets, table, example, note, links, sources.
 * `sources` are the pages the section's facts come from, so a reviewer can check it on its own.
 */
export interface GuideSection extends DocumentSection {
  readonly steps?: readonly { readonly title: string; readonly body: string }[];
  readonly table?: GuideTable;
  /** A worked example: VA's own, or arithmetic on VA's published figures. Never a prediction for a reader. */
  readonly example?: { readonly title: string; readonly paragraphs: readonly string[] };
  /** Closing sentence after the lists, usually an exception or a caution. */
  readonly note?: string;
  /** Pages on this site. A link to an unlisted draft is left out until that draft is reviewed. */
  readonly links?: readonly { readonly label: string; readonly href: string }[];
  readonly sources: readonly Source[];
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
  /** Three to five one-line takeaways shown first. Each is explained and sourced in a section below. */
  readonly keyPoints: readonly string[];
  readonly sections: readonly GuideSection[];
  readonly faqs: readonly { readonly question: string; readonly answer: string }[];
  readonly sources: readonly Source[];
  readonly related: readonly string[];
  readonly status: "draft" | "reviewed";
  /**
   * A draft that no public page links to. Its URL works (noindex, marked as a draft) so the reviewer can read it.
   * Ignored once the guide is reviewed; see `isListed()` in src/services/content.ts.
   */
  readonly unlisted?: true;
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
  readonly sections: readonly DocumentSection[];
}
