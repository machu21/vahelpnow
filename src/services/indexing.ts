import "server-only";
import type { MetadataRoute } from "next";
import { DOCUMENTS } from "@/content/documents";
import { GUIDES } from "@/content/guides";
import { IMAGES } from "@/content/images";
import { CURRENT_RATES } from "@/content/rates/current";
import { SITE } from "@/content/site";
import { DIRECTORY_PATH, statePath } from "@/content/us-states";
import { directoryMeta, hasListings, stateSummaries } from "@/services/accreditation/directory";
import { guidePath, listedGuides, listPublicPaths } from "@/services/content";
import { absoluteUrl } from "@/services/structured-data";

/** Latest of several ISO dates (date-only strings sort correctly as text). */
export function latestDate(dates: readonly string[]): string | undefined {
  return [...dates].sort().at(-1);
}

/**
 * When each page's facts last changed. Google uses <lastmod> only while it stays accurate, so pages without a
 * dated source (contact, free help) get none rather than a build date.
 */
function lastModifiedByPath(): ReadonlyMap<string, string> {
  const syncedAt = directoryMeta().syncedAt;
  const ratesDate = CURRENT_RATES.retrievedOn;
  const dates = new Map<string, string>([
    ["/", latestDate([ratesDate, ...[...listedGuides("benefit"), ...listedGuides("guide")].map((guide) => guide.updatedOn)]) ?? ratesDate],
    ["/tools/va-disability-calculator", ratesDate],
    ["/rates/disability-compensation", ratesDate],
    [DIRECTORY_PATH, syncedAt],
  ]);
  for (const kind of ["benefit", "guide"] as const) {
    const updated = latestDate(listedGuides(kind).map((guide) => guide.updatedOn));
    if (updated) dates.set(kind === "benefit" ? "/benefits" : "/guides", updated);
  }
  for (const guide of GUIDES) dates.set(guidePath(guide), guide.updatedOn);
  for (const document of Object.values(DOCUMENTS)) dates.set(`/${document.slug}`, document.updatedOn);
  return dates;
}

/** Photos shown on each page, for Google Images (image sitemap extension). Only reviewed files have a `src`. */
function imagesByPath(): ReadonlyMap<string, readonly string[]> {
  const images = new Map<string, readonly string[]>();
  const hero = IMAGES.hero.src;
  if (hero) images.set("/", [absoluteUrl(hero)]);
  for (const guide of GUIDES) {
    const src = guide.image ? IMAGES[guide.image].src : null;
    if (src) images.set(guidePath(guide), [absoluteUrl(src)]);
  }
  return images;
}

export function sitemapEntries(): MetadataRoute.Sitemap {
  const emptyStates = new Set(stateSummaries().filter((entry) => !hasListings(entry.counts)).map((entry) => statePath(entry.state)));
  const syncedAt = directoryMeta().syncedAt;
  const lastModified = lastModifiedByPath();
  const images = imagesByPath();

  return listPublicPaths()
    .filter((path) => !emptyStates.has(path))
    .map((path) => {
      const modified = path.startsWith(`${DIRECTORY_PATH}/`) ? syncedAt : lastModified.get(path);
      const pageImages = images.get(path);
      return {
        url: absoluteUrl(path),
        ...(modified ? { lastModified: modified } : {}),
        ...(pageImages ? { images: [...pageImages] } : {}),
      };
    });
}

/**
 * robots.txt. Preview and development builds on Vercel block all crawling so test deployments never compete with
 * the real site; production allows everything except the API.
 */
export function robotsConfig(vercelEnv: string | undefined): MetadataRoute.Robots {
  if (vercelEnv && vercelEnv !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
