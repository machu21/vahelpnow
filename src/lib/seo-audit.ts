import { z } from "zod";

/**
 * On-page SEO checks for one rendered HTML page. Pure and dependency-free so the same rules run in
 * Playwright (local production build) and in `npm run seo:audit` (the live site after a deploy).
 * Parses Next.js's own head output, which writes one tag per element in a stable attribute order.
 */
export interface SeoIssue {
  readonly rule: string;
  readonly message: string;
}

export const SEO_LIMITS = {
  /** Full <title>, template suffix included. Google cuts by pixel width, roughly 60–70 characters. */
  titleMax: 70,
  descriptionMin: 50,
  descriptionMax: 160,
} as const;

const ENTITIES: Readonly<Record<string, string>> = { "&amp;": "&", "&quot;": '"', "&#x27;": "'", "&#39;": "'", "&lt;": "<", "&gt;": ">" };
const decode = (value: string) => value.replace(/&(amp|quot|#x27|#39|lt|gt);/g, (entity) => ENTITIES[entity] ?? entity);

const first = (html: string, pattern: RegExp) => {
  const match = pattern.exec(html);
  return match?.[1] === undefined ? null : decode(match[1]);
};

const jsonLdNode = z.object({ "@type": z.union([z.string(), z.array(z.string())]).optional(), "@graph": z.array(z.unknown()).optional() }).passthrough();
const jsonLdDocument = z.object({ "@context": z.string() }).passthrough();

/** Every `@type` in a JSON-LD document, walking `@graph` and nested objects. */
export function jsonLdTypes(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(jsonLdTypes);
  const node = jsonLdNode.safeParse(value);
  if (!node.success) return [];
  const own = node.data["@type"];
  const types = own === undefined ? [] : Array.isArray(own) ? own : [own];
  return [...types, ...Object.entries(node.data).filter(([key]) => key !== "@type").flatMap(([, child]) => (typeof child === "object" && child !== null ? jsonLdTypes(child) : []))];
}

export interface PageFacts {
  readonly title: string | null;
  readonly description: string | null;
  readonly canonical: string | null;
  readonly robots: string | null;
  readonly ogImage: string | null;
  readonly h1Count: number;
  readonly jsonLd: readonly unknown[];
  readonly jsonLdErrors: number;
}

export function readPageFacts(html: string): PageFacts {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1] ?? "");
  const jsonLd: unknown[] = [];
  let jsonLdErrors = 0;
  for (const block of blocks) {
    try {
      const parsed: unknown = JSON.parse(block);
      if (jsonLdDocument.safeParse(parsed).success) jsonLd.push(parsed);
      else jsonLdErrors += 1;
    } catch {
      jsonLdErrors += 1;
    }
  }
  return {
    title: first(html, /<title>([^<]*)<\/title>/),
    description: first(html, /<meta name="description" content="([^"]*)"/),
    canonical: first(html, /<link rel="canonical" href="([^"]*)"/),
    robots: first(html, /<meta name="robots" content="([^"]*)"/),
    ogImage: first(html, /<meta property="og:image" content="([^"]*)"/),
    h1Count: (html.match(/<h1[\s>]/g) ?? []).length,
    jsonLd,
    jsonLdErrors,
  };
}

/**
 * Checks a page that is listed in the sitemap, so it must be indexable.
 * `url` is the canonical URL the sitemap lists for it.
 */
export function auditIndexablePage(html: string, url: string): SeoIssue[] {
  const facts = readPageFacts(html);
  const issues: SeoIssue[] = [];
  const add = (rule: string, message: string) => issues.push({ rule, message });
  const isHome = new URL(url).pathname === "/";

  if (!facts.title) add("title", "missing <title>");
  else if (facts.title.length > SEO_LIMITS.titleMax) add("title", `title is ${facts.title.length} characters (max ${SEO_LIMITS.titleMax}): "${facts.title}"`);

  if (!facts.description) add("description", "missing meta description");
  else if (facts.description.length < SEO_LIMITS.descriptionMin || facts.description.length > SEO_LIMITS.descriptionMax)
    add("description", `description is ${facts.description.length} characters (want ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax})`);

  if (!facts.canonical) add("canonical", "missing canonical link");
  else if (facts.canonical !== url) add("canonical", `canonical ${facts.canonical} differs from sitemap URL ${url}`);

  if (facts.robots && /noindex/i.test(facts.robots)) add("robots", `sitemap lists a noindex page (robots: ${facts.robots})`);
  if (!facts.ogImage) add("og:image", "missing og:image");
  else if (new URL(facts.ogImage).origin !== new URL(url).origin) add("og:image", `og:image ${facts.ogImage} is on another origin`);
  if (facts.h1Count !== 1) add("h1", `expected one <h1>, found ${facts.h1Count}`);

  if (facts.jsonLdErrors) add("json-ld", `${facts.jsonLdErrors} JSON-LD block(s) failed to parse or lack @context`);
  const types = new Set(facts.jsonLd.flatMap(jsonLdTypes));
  if (!types.has("Organization") || !types.has("WebSite")) add("json-ld", "missing site Organization/WebSite graph");
  if (!isHome && !types.has("BreadcrumbList")) add("json-ld", "missing BreadcrumbList");

  return issues;
}

export interface IconLink {
  readonly rel: string;
  readonly href: string;
  readonly type: string | null;
  readonly sizes: string | null;
}

const ICON_RELS = /^(icon|shortcut icon|apple-touch-icon)$/i;

/** Icon `<link>` tags. Google picks the search-result favicon from these on the home page. */
export function readIconLinks(html: string): IconLink[] {
  return [...html.matchAll(/<link\b[^>]*>/g)].flatMap(([tag]) => {
    const attr = (name: string) => first(tag, new RegExp(`\\s${name}="([^"]*)"`));
    const rel = attr("rel");
    const href = attr("href");
    return rel && href && ICON_RELS.test(rel) ? [{ rel, href, type: attr("type"), sizes: attr("sizes") }] : [];
  });
}

/**
 * Favicon rules for Google Search (developers.google.com/search/docs/appearance/favicon-in-search):
 * a `rel="icon"` on the home page, square and larger than 48px (we require a multiple of 48), plus
 * /favicon.ico, which Bing and browsers request when a page names no icon.
 */
export function auditSearchIcons(icons: readonly IconLink[]): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const relIcons = icons.filter((icon) => /icon$/i.test(icon.rel) && !/apple/i.test(icon.rel));
  if (!relIcons.length) issues.push({ rule: "favicon", message: 'home page has no <link rel="icon">' });
  if (!relIcons.some((icon) => icon.href.split("?")[0]?.endsWith("/favicon.ico"))) issues.push({ rule: "favicon", message: "home page does not link /favicon.ico" });
  const squareSizes = relIcons.flatMap((icon) => (icon.sizes ?? "").split(/\s+/)).flatMap((size) => {
    const match = /^(\d+)x(\d+)$/.exec(size);
    return match && match[1] === match[2] ? [Number(match[1])] : [];
  });
  if (!squareSizes.some((size) => size >= 48 && size % 48 === 0)) issues.push({ rule: "favicon", message: "no square raster icon at a multiple of 48px (48, 96, 144, 192…)" });
  return issues;
}

function jsonLdNodes(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.flatMap(jsonLdNodes);
  if (typeof value !== "object" || value === null) return [];
  return [value, ...Object.values(value).flatMap(jsonLdNodes)];
}

const organizationLogo = z.object({ "@type": z.literal("Organization"), logo: z.union([z.string(), z.object({ url: z.string() }).passthrough()]) }).passthrough();

/** The Organization `logo` URL Google uses for the brand logo in Search, or null. */
export function organizationLogoUrl(jsonLd: readonly unknown[]): string | null {
  for (const node of jsonLd.flatMap(jsonLdNodes)) {
    const parsed = organizationLogo.safeParse(node);
    if (parsed.success) return typeof parsed.data.logo === "string" ? parsed.data.logo : parsed.data.logo.url;
  }
  return null;
}

/** `<loc>` values from a sitemap. */
export function parseSitemapUrls(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1] ?? "").trim());
}
