import type { MetadataRoute } from "next";
import { sitemapEntries } from "@/services/indexing";

/** Reviewed, indexable pages only, with real last-modified dates and page photos. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries();
}
