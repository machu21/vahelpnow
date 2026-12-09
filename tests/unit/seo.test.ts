import { afterEach, describe, expect, it, vi } from "vitest";
import { GUIDES } from "@/content/guides";
import { SITE } from "@/content/site";
import { auditIndexablePage, auditSearchIcons, jsonLdTypes, organizationLogoUrl, parseSitemapUrls, readIconLinks, readPageFacts, SEO_LIMITS } from "@/lib/seo-audit";
import { guideMetadata, guidePath, isUnknownContentPath, pageMetadata } from "@/services/content";
import { absoluteUrl, calculatorJsonLd, collectionJsonLd, guideJsonLd, siteJsonLd, webPageJsonLd } from "@/services/structured-data";

// services/indexing reads the directory snapshot and is marked server-only.
vi.mock("server-only", () => ({}));

type Node = Record<string, unknown>;
const nodes = (data: unknown): Node[] => ((data as { "@graph": Node[] })["@graph"] ?? []);
const byType = (data: unknown, type: string) => nodes(data).find((node) => node["@type"] === type);

/** Every string value that looks like a URL or @id, anywhere in the document. */
function urlsIn(value: unknown): string[] {
  if (typeof value === "string") return /^https?:\/\//.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(urlsIn);
  if (value && typeof value === "object") return Object.values(value).flatMap(urlsIn);
  return [];
}

describe("canonical origin", () => {
  it("is an https origin with no trailing slash, so canonicals and sitemap URLs are built the same way", () => {
    const origin = new URL(SITE.url);
    expect(origin.protocol).toBe("https:");
    expect(SITE.url).toBe(origin.origin);
    expect(absoluteUrl("/")).toBe(SITE.url);
    expect(absoluteUrl("/free-help")).toBe(`${SITE.url}/free-help`);
  });
});

describe("page metadata", () => {
  it("sets canonical, share card and large X card, and stays indexable by default", () => {
    const meta = pageMetadata({ title: "Free help with a VA claim", description: "Where to get free help.", path: "/free-help" });
    expect(meta.alternates?.canonical).toBe("/free-help");
    expect(meta.openGraph).toMatchObject({ url: "/free-help", siteName: SITE.name, type: "website", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.robots).toBeUndefined();
  });

  it("leaves out the site card when the page has its own, since config images would override it", () => {
    expect(pageMetadata({ title: "t", description: "d", path: "/x", ownShareCard: true }).openGraph).not.toHaveProperty("images");
    const draft = GUIDES[0];
    if (draft) expect(guideMetadata(draft).openGraph).not.toHaveProperty("images");
  });

  it("drops the title template only when asked, and noindexes when told", () => {
    expect(pageMetadata({ title: "Home", description: "d", path: "/", absoluteTitle: true }).title).toEqual({ absolute: "Home" });
    expect(pageMetadata({ title: "Thin", description: "d", path: "/x", index: false }).robots).toEqual({ index: false, follow: true });
  });

  it("keeps draft guides out of the index and dates reviewed ones as articles", () => {
    const draft = GUIDES.find((guide) => guide.status === "draft");
    expect(draft).toBeDefined();
    if (!draft) return;
    expect(guideMetadata(draft).robots).toEqual({ index: false, follow: true });
    const reviewed = { ...draft, status: "reviewed" as const };
    const meta = guideMetadata(reviewed);
    expect(meta.robots).toBeUndefined();
    expect(meta.openGraph).toMatchObject({ type: "article", publishedTime: draft.publishedOn, modifiedTime: draft.updatedOn, url: guidePath(draft) });
  });
});

describe("structured data", () => {
  it("describes the site once: Organization with a raster logo and policies, WebSite with the site name", () => {
    const data = siteJsonLd();
    const org = byType(data, "Organization");
    expect(org).toMatchObject({ "@id": `${SITE.url}/#organization`, name: SITE.name, publishingPrinciples: `${SITE.url}/editorial-policy` });
    expect(org?.logo).toMatchObject({ url: `${SITE.url}/logo.png`, width: 512, height: 512 });
    expect(byType(data, "WebSite")).toMatchObject({ "@id": `${SITE.url}/#website`, name: SITE.name, alternateName: SITE.alternateName, inLanguage: "en-US" });
  });

  it("gives each guide a WebPage, Article, breadcrumbs and FAQ, all on the canonical origin", () => {
    for (const guide of GUIDES) {
      const data = guideJsonLd(guide);
      const url = absoluteUrl(guidePath(guide));
      const article = byType(data, "Article");
      expect(article, guide.slug).toMatchObject({ headline: guide.title, datePublished: guide.publishedOn, dateModified: guide.updatedOn, author: { name: SITE.name } });
      expect(Array.isArray(article?.image) && article.image.length > 0, guide.slug).toBe(true);
      expect(byType(data, "WebPage"), guide.slug).toMatchObject({ "@id": `${url}#webpage`, mainEntity: { "@id": `${url}#article` } });
      const crumbs = byType(data, "BreadcrumbList")?.itemListElement as { position: number; item: string }[];
      expect(crumbs.map((crumb) => crumb.position)).toEqual([1, 2, 3]);
      expect(crumbs.at(-1)?.item).toBe(url);
      expect(Boolean(byType(data, "FAQPage")), guide.slug).toBe(guide.faqs.length > 0);
      for (const link of urlsIn(data).filter((value) => value !== "https://schema.org" && !value.startsWith("https://www.va.gov/") && !value.startsWith("https://www.ecfr.gov/"))) {
        expect(link.startsWith(SITE.url), `${guide.slug}: ${link}`).toBe(true);
      }
    }
  });

  it("only names a reviewer on the page once a known reviewer has signed off", () => {
    for (const guide of GUIDES) {
      const page = byType(guideJsonLd(guide), "WebPage");
      if (guide.status === "draft") expect(page?.reviewedBy, guide.slug).toBeUndefined();
      // reviewedBy belongs on WebPage in schema.org, never on the Article.
      expect(byType(guideJsonLd(guide), "Article")?.reviewedBy).toBeUndefined();
    }
  });

  it("marks up the calculator as a free web app with no invented ratings", () => {
    const data = calculatorJsonLd({ title: "Calc", description: "Desc", ratesRetrievedOn: "2026-11-26" });
    const app = byType(data, "WebApplication");
    expect(app).toMatchObject({ isAccessibleForFree: true, offers: { price: 0 } });
    expect(app).not.toHaveProperty("aggregateRating");
    expect(byType(data, "WebPage")).toMatchObject({ dateModified: "2026-11-26" });
  });

  it("lists collection items in order and omits breadcrumbs only on the home page", () => {
    const list = collectionJsonLd({ path: "/guides", title: "Guides", description: "d", crumbs: [{ name: "Guides", path: "/guides" }], items: [{ name: "A", path: "/guides/a" }, { name: "B", path: "/guides/b" }] });
    expect(byType(list, "ItemList")).toMatchObject({ numberOfItems: 2, itemListElement: [{ position: 1, url: `${SITE.url}/guides/a` }, { position: 2 }] });
    expect(byType(list, "CollectionPage")).toBeDefined();
    const home = webPageJsonLd({ path: "/", title: "Home", description: "d", crumbs: [] });
    expect(byType(home, "BreadcrumbList")).toBeUndefined();
    expect(byType(home, "WebPage")).not.toHaveProperty("breadcrumb");
  });
});

describe("share-card routes", () => {
  it("lets a known page's opengraph-image through the 404 proxy and still 404s unknown slugs", () => {
    expect(isUnknownContentPath("/guides/intent-to-file/opengraph-image")).toBe(false);
    // Inside a route group Next suffixes metadata routes with a hash.
    expect(isUnknownContentPath("/guides/intent-to-file/opengraph-image-1kutxw")).toBe(false);
    expect(isUnknownContentPath("/guides/made-up/opengraph-image-1kutxw")).toBe(true);
    expect(isUnknownContentPath("/accredited-representatives/texas/opengraph-image")).toBe(false);
    expect(isUnknownContentPath("/guides/made-up/opengraph-image")).toBe(true);
    // Not a card route: "opengraph-image" is not a guide slug.
    expect(isUnknownContentPath("/guides/opengraph-image")).toBe(true);
  });
});

describe("sitemap and robots", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function loadIndexing() {
    vi.stubEnv("ACCREDITATION_SNAPSHOT", "tests/fixtures/accreditation-snapshot.json");
    vi.resetModules();
    const indexing = await import("@/services/indexing");
    const directory = await import("@/services/accreditation/directory");
    return { indexing, directory };
  }

  it("lists only reviewed, non-empty pages on the canonical origin, with real dates", async () => {
    const { indexing, directory } = await loadIndexing();
    const entries = indexing.sitemapEntries();
    const urls = entries.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url === SITE.url || url.startsWith(`${SITE.url}/`), url).toBe(true);
    for (const guide of GUIDES) expect(urls.includes(absoluteUrl(guidePath(guide)))).toBe(guide.status === "reviewed");

    const summaries = directory.stateSummaries();
    for (const { state, counts } of summaries) expect(urls.includes(absoluteUrl(`/accredited-representatives/${state.slug}`)), state.slug).toBe(directory.hasListings(counts));

    for (const entry of entries) if (entry.lastModified !== undefined) expect(Number.isNaN(new Date(entry.lastModified).getTime()), entry.url).toBe(false);
    const rates = entries.find((entry) => entry.url.endsWith("/rates/disability-compensation"));
    expect(rates?.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(entries.find((entry) => entry.url.endsWith("/contact"))?.lastModified).toBeUndefined();
  });

  it("lists reviewed photos for the pages that show them", async () => {
    const { indexing } = await loadIndexing();
    const home = indexing.sitemapEntries().find((entry) => entry.url === SITE.url);
    expect(home?.images?.[0]).toMatch(new RegExp(`^${SITE.url}/images/.+\\.webp$`));
  });

  it("picks the latest of several dates", async () => {
    const { indexing } = await loadIndexing();
    expect(indexing.latestDate(["2026-11-26", "2026-12-01", "2026-11-28"])).toBe("2026-12-01");
    expect(indexing.latestDate([])).toBeUndefined();
  });

  it("blocks crawling on Vercel preview builds and points production crawlers at the sitemap", async () => {
    const { indexing } = await loadIndexing();
    expect(indexing.robotsConfig("preview")).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(indexing.robotsConfig("development").rules).toEqual({ userAgent: "*", disallow: "/" });
    for (const env of ["production", undefined]) {
      expect(indexing.robotsConfig(env)).toEqual({ rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: `${SITE.url}/sitemap.xml` });
    }
  });
});

describe("seo audit rules", () => {
  const url = `${SITE.url}/free-help`;
  const ld = (data: unknown) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
  const site = ld(siteJsonLd());
  const page = ld(webPageJsonLd({ path: "/free-help", title: "Free help", description: "d", crumbs: [{ name: "Free help", path: "/free-help" }] }));
  const good = [
    "<html><head><title>Free help with a VA claim | VAHelpNow</title>",
    '<meta name="description" content="Where to get free, accredited help with a VA claim, and how to reach VA directly. You never have to pay to file."/>',
    `<link rel="canonical" href="${url}"/>`,
    `<meta property="og:image" content="${SITE.url}/opengraph-image"/>`,
    `</head><body><h1>Free help</h1>${site}${page}</body></html>`,
  ].join("");

  it("passes a complete page", () => {
    expect(auditIndexablePage(good, url)).toEqual([]);
    expect(readPageFacts(good).title).toBe("Free help with a VA claim | VAHelpNow");
  });

  it("flags a canonical on another host, noindex, a second h1 and broken JSON-LD", () => {
    const bad = good
      .replace(`href="${url}"`, 'href="https://vahelpnow.com/free-help"')
      .replace("</head>", '<meta name="robots" content="noindex, follow"/></head>')
      .replace("</body>", '<h1>Again</h1><script type="application/ld+json">{oops</script></body>');
    const rules = auditIndexablePage(bad, url).map((issue) => issue.rule);
    expect(rules).toEqual(expect.arrayContaining(["canonical", "robots", "h1", "json-ld"]));
  });

  it("flags long titles, short descriptions, missing breadcrumbs and a missing share image", () => {
    const bad = good
      .replace(/<title>[^<]*<\/title>/, `<title>${"x".repeat(SEO_LIMITS.titleMax + 1)}</title>`)
      .replace(/content="Where[^"]*"/, 'content="Too short."')
      .replace(page, "")
      .replace(/<meta property="og:image"[^>]*>/, "");
    const rules = auditIndexablePage(bad, url).map((issue) => issue.rule);
    expect(rules).toEqual(expect.arrayContaining(["title", "description", "json-ld", "og:image"]));
  });

  it("decodes entities before measuring and reads @type through graphs", () => {
    expect(readPageFacts("<title>VA&#x27;s rates &amp; pay</title>").title).toBe("VA's rates & pay");
    expect(jsonLdTypes(guideJsonLd(GUIDES[0]!))).toEqual(expect.arrayContaining(["WebPage", "Article", "BreadcrumbList", "Organization"]));
  });

  it("reads page URLs from a sitemap and ignores image locations", () => {
    const xml = `<urlset><url><loc>${SITE.url}</loc><image:image><image:loc>${SITE.url}/images/a.webp</image:loc></image:image></url><url><loc>${SITE.url}/a?x=1&amp;y=2</loc></url></urlset>`;
    expect(parseSitemapUrls(xml)).toEqual([SITE.url, `${SITE.url}/a?x=1&y=2`]);
  });
});

describe("search favicon and logo rules", () => {
  const head = [
    '<link rel="icon" href="/favicon.ico?favicon.0b3bf435.ico" sizes="48x48" type="image/x-icon"/>',
    '<link rel="icon" href="/icon.svg?icon.1zo7.svg" sizes="any" type="image/svg+xml"/>',
    '<link rel="icon" href="/icon1.png?icon1.9f2a.png" sizes="192x192" type="image/png"/>',
    '<link rel="apple-touch-icon" href="/apple-icon?46ed" type="image/png" sizes="180x180"/>',
    '<link rel="stylesheet" href="/a.css"/>',
  ].join("");

  it("reads icon links and passes a home page with favicon.ico and a 48px-multiple raster icon", () => {
    const icons = readIconLinks(head);
    expect(icons.map((icon) => icon.rel)).toEqual(["icon", "icon", "icon", "apple-touch-icon"]);
    expect(icons[2]).toEqual({ rel: "icon", href: "/icon1.png?icon1.9f2a.png", type: "image/png", sizes: "192x192" });
    expect(auditSearchIcons(icons)).toEqual([]);
  });

  it("flags a page with only an SVG icon: no favicon.ico and no raster size Google recommends", () => {
    const svgOnly = readIconLinks('<link rel="icon" href="/icon.svg" sizes="any" type="image/svg+xml"/><link rel="apple-touch-icon" href="/apple-icon" sizes="180x180"/>');
    expect(auditSearchIcons(svgOnly).map((issue) => issue.message)).toEqual(["home page does not link /favicon.ico", "no square raster icon at a multiple of 48px (48, 96, 144, 192…)"]);
    expect(auditSearchIcons([]).map((issue) => issue.message)).toContain('home page has no <link rel="icon">');
  });

  it("finds the Organization logo inside the site graph", () => {
    expect(organizationLogoUrl([siteJsonLd()])).toBe(`${SITE.url}/logo.png`);
    expect(organizationLogoUrl([{ "@context": "https://schema.org", "@type": "Organization", logo: "https://example.com/l.png" }])).toBe("https://example.com/l.png");
    expect(organizationLogoUrl([{ "@type": "WebSite" }])).toBeNull();
  });
});
