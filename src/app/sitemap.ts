import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { listPublicPaths } from "@/services/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return listPublicPaths().map((path) => ({
    url: `${SITE.url}${path === "/" ? "" : path}`,
    changeFrequency: path.startsWith("/guides/") || path.startsWith("/benefits/") ? "monthly" : "weekly",
    priority: path === "/" || path.startsWith("/tools/") ? 1 : path.startsWith("/rates/") ? 0.9 : 0.6,
  }));
}
