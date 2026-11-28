/**
 * Ad placements and where they may appear. One place to change when moving from AdSense to
 * Mediavine/Raptive. Policy rules encoded here:
 * - no ads on trust, legal, contact, free-help or accredited-representative directory pages, or anywhere crisis resources are the focus;
 * - never inside the calculator form or next to its controls (accidental-click policy);
 * - at most MAX_ADS_PER_PAGE units in the content area.
 */
export type PageType = "home" | "benefit" | "guide" | "tool" | "rates" | "index" | "trust";
export type AdPlacement = "in-article-1" | "in-article-2" | "below-content" | "below-tool";

export const MAX_ADS_PER_PAGE = 3;

interface PlacementSpec {
  /** Reserved height in px so the ad never shifts the layout (CLS). */
  readonly height: { readonly mobile: number; readonly desktop: number };
  readonly pageTypes: readonly PageType[];
}

export const AD_PLACEMENTS: Readonly<Record<AdPlacement, PlacementSpec>> = {
  "in-article-1": { height: { mobile: 280, desktop: 280 }, pageTypes: ["benefit", "guide"] },
  "in-article-2": { height: { mobile: 280, desktop: 280 }, pageTypes: ["benefit", "guide"] },
  "below-content": { height: { mobile: 280, desktop: 250 }, pageTypes: ["home", "benefit", "guide", "index", "rates"] },
  "below-tool": { height: { mobile: 280, desktop: 250 }, pageTypes: ["tool"] },
};

export function isPlacementAllowed(placement: AdPlacement, pageType: PageType): boolean {
  return AD_PLACEMENTS[placement].pageTypes.includes(pageType);
}

export function placementsFor(pageType: PageType): AdPlacement[] {
  return (Object.keys(AD_PLACEMENTS) as AdPlacement[]).filter((placement) => isPlacementAllowed(placement, pageType));
}

const CLIENT_PATTERN = /^ca-pub-\d{10,20}$/;

/** NEXT_PUBLIC_ vars must be read with literal names so Next can inline them at build time. */
const SLOT_IDS: Readonly<Record<AdPlacement, string | undefined>> = {
  "in-article-1": process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE_1,
  "in-article-2": process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE_2,
  "below-content": process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW_CONTENT,
  "below-tool": process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW_TOOL,
};

export function adsenseClient(value = process.env.NEXT_PUBLIC_ADSENSE_CLIENT): string | null {
  return value && CLIENT_PATTERN.test(value) ? value : null;
}

export function adSlotId(placement: AdPlacement): string | null {
  const id = SLOT_IDS[placement];
  return id && /^\d{6,20}$/.test(id) ? id : null;
}

/** Shows labelled, empty reserved boxes so layout and CLS can be reviewed before AdSense approval. */
export function adsPreview(): boolean {
  return process.env.NEXT_PUBLIC_ADS_PREVIEW === "true";
}

/** ads.txt lines: the AdSense line derived from the client id, plus any extra lines (premium networks). */
export function adsTxtLines(client = adsenseClient(), extra = process.env.ADS_TXT_EXTRA ?? ""): string[] {
  const lines: string[] = [];
  if (client) lines.push(`google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`);
  for (const line of extra.split(/\r?\n|;/)) {
    const trimmed = line.trim();
    if (trimmed && /^[\w.-]+,\s*[\w-]+,\s*(DIRECT|RESELLER)(,\s*[\w]+)?$/i.test(trimmed)) lines.push(trimmed);
  }
  return lines;
}
