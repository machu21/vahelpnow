import type { Guide } from "@/types/domain";
import { BENEFIT_HUBS } from "./benefits";
import { CLAIM_GUIDES } from "./claims";
import { REVIEW_GUIDES } from "./reviews";
import { SOURCES } from "./sources";
import { TOXIC_EXPOSURE_GUIDES } from "./toxic-exposure";

export { SOURCES };

/**
 * Benefit hubs and how-to guides, in the order the index pages list them. Every factual claim must be
 * supported by a source listed on its section. All entries start as drafts: they render with a "draft"
 * notice, are excluded from the sitemap and search indexing, and are not used by the assistant until a
 * reviewer signs them off.
 */
export const GUIDES: readonly Guide[] = [...BENEFIT_HUBS, ...CLAIM_GUIDES, ...TOXIC_EXPOSURE_GUIDES, ...REVIEW_GUIDES];

export const getGuide = (slug: string, kind?: Guide["kind"]) => GUIDES.find((guide) => guide.slug === slug && (!kind || guide.kind === kind));
export const publishedGuides = () => GUIDES.filter((guide) => guide.status === "reviewed");
