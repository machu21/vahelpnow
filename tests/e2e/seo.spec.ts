import { expect, test } from "@playwright/test";
import { SITE } from "../../src/content/site";
import { auditIndexablePage, auditSearchIcons, organizationLogoUrl, parseSitemapUrls, readIconLinks, readPageFacts } from "../../src/lib/seo-audit";

/**
 * Same rules as `npm run seo:audit`, run against the local production build. HTTP-level checks, so they run
 * once (desktop project). The fixture directory lists people in Florida and Texas only.
 */
test.describe("search engine readiness", () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== "desktop", "HTTP checks run once");
  });

  test("every sitemap page answers 200 and passes the on-page checks", async ({ request }) => {
    const urls = parseSitemapUrls(await (await request.get("/sitemap.xml")).text());
    expect(urls.length).toBeGreaterThan(10);
    const failures: string[] = [];
    for (const url of urls) {
      const path = new URL(url).pathname;
      const response = await request.get(path, { maxRedirects: 0 });
      if (response.status() !== 200) {
        failures.push(`${path}: HTTP ${response.status()}`);
        continue;
      }
      for (const issue of auditIndexablePage(await response.text(), url)) failures.push(`${path} [${issue.rule}] ${issue.message}`);
    }
    expect(failures).toEqual([]);
  });

  test("the sitemap leaves out drafts and states with no listings, which are noindexed", async ({ request }) => {
    const urls = parseSitemapUrls(await (await request.get("/sitemap.xml")).text());
    expect(urls).toContain(`${SITE.url}/accredited-representatives/florida`);
    for (const path of ["/guides/intent-to-file", "/accredited-representatives/wyoming"]) {
      expect(urls).not.toContain(`${SITE.url}${path}`);
      const facts = readPageFacts(await (await request.get(path)).text());
      expect(facts.robots, path).toMatch(/noindex/);
      expect(facts.canonical, path).toBe(`${SITE.url}${path}`);
    }
  });

  test("robots.txt allows the site, blocks the API and names the canonical sitemap", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
    expect(robots).toMatch(/^Disallow: \/api\/$/m);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  // Card URLs inside the (marketing) route group carry a build hash (opengraph-image-<hash>), so they are read from the page.
  const OWN_CARDS = ["/tools/va-disability-calculator", "/rates/disability-compensation", "/guides/va-claim-exam", "/benefits/home-loans", "/accredited-representatives/texas"];

  test("each page shares its own card as a PNG, and other pages fall back to the site card", async ({ request }) => {
    const cardPaths: string[] = [];
    for (const path of OWN_CARDS) {
      const { ogImage } = readPageFacts(await (await request.get(path)).text());
      const card = new URL(ogImage ?? "about:blank").pathname;
      expect(card, path).toMatch(new RegExp(`^${path}/opengraph-image(-[a-z0-9]+)?$`));
      cardPaths.push(card);
    }
    const about = readPageFacts(await (await request.get("/about")).text());
    expect(new URL(about.ogImage ?? "about:blank").pathname).toBe("/opengraph-image");

    for (const path of [...cardPaths, "/opengraph-image", "/logo.png", "/apple-icon"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-type"], path).toBe("image/png");
    }
    const guideCard = cardPaths.find((card) => card.startsWith("/guides/")) ?? "";
    expect((await request.get(guideCard.replace("/va-claim-exam/", "/made-up/"))).status()).toBe(404);
  });

  test("the home page gives Google a favicon it can show in results and an Organization logo", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const icons = readIconLinks(html);
    expect(auditSearchIcons(icons)).toEqual([]);

    const logo = organizationLogoUrl(readPageFacts(html).jsonLd);
    expect(logo).toBe(`${SITE.url}/logo.png`);
    const files = [...icons.map((icon) => icon.href), "/favicon.ico", new URL(logo ?? "about:blank").pathname];
    for (const href of files) {
      const response = await request.get(href, { maxRedirects: 0 });
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"], href).toMatch(/^image\//);
    }
  });
});
