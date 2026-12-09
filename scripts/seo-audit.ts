/**
 * Live SEO audit. Run after every production deploy and after any domain change.
 *
 *   npm run seo:audit                                 audits SITE.url (the canonical origin)
 *   npm run seo:audit -- https://preview.example.com  audits another origin, expecting SITE.url canonicals
 *
 * Fails (exit 1) when: the canonical origin redirects, robots.txt points to another sitemap, the home page's
 * favicons or Organization logo are missing or don't load, any sitemap URL redirects or errors, or a listed
 * page breaks the on-page rules in src/lib/seo-audit.ts.
 */
import { SITE } from "../src/content/site";
import { auditIndexablePage, auditSearchIcons, organizationLogoUrl, parseSitemapUrls, readIconLinks, readPageFacts, type SeoIssue } from "../src/lib/seo-audit";

const CONCURRENCY = 6;
const HEADERS = { "user-agent": "seo-audit-script/1.0 (+site owner check)" };

interface Finding {
  readonly url: string;
  readonly issues: readonly SeoIssue[];
}

async function get(url: string): Promise<Response> {
  return fetch(url, { redirect: "manual", headers: HEADERS });
}

/** Rewrites a canonical URL onto the origin being audited (same URL when auditing production). */
const onOrigin = (canonicalUrl: string, origin: string) => `${origin}${new URL(canonicalUrl).pathname}`;

async function auditUrl(canonicalUrl: string, origin: string): Promise<Finding> {
  const response = await get(onOrigin(canonicalUrl, origin));
  if (response.status !== 200) {
    const location = response.headers.get("location");
    return { url: canonicalUrl, issues: [{ rule: "status", message: `HTTP ${response.status}${location ? ` → ${location}` : ""}` }] };
  }
  return { url: canonicalUrl, issues: auditIndexablePage(await response.text(), canonicalUrl) };
}

/** Favicon links, /favicon.ico and the Organization logo: present, and each answers 200 with an image. */
async function auditBrandImages(homeHtml: string, origin: string): Promise<SeoIssue[]> {
  const icons = readIconLinks(homeHtml);
  const issues = auditSearchIcons(icons);
  const logo = organizationLogoUrl(readPageFacts(homeHtml).jsonLd);
  if (!logo) issues.push({ rule: "logo", message: "home page has no Organization logo in its JSON-LD" });
  const files = [...icons.map((icon) => new URL(icon.href, origin).href), `${origin}/favicon.ico`, ...(logo ? [onOrigin(logo, origin)] : [])];
  for (const file of files) {
    const response = await get(file);
    const type = response.headers.get("content-type") ?? "";
    if (response.status !== 200 || !type.startsWith("image/")) issues.push({ rule: file.includes("logo") ? "logo" : "favicon", message: `${file} answered ${response.status} ${type}` });
  }
  return issues;
}

async function mapLimited<T, R>(items: readonly T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      const item = items[index];
      if (item !== undefined) results[index] = await task(item);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function main(): Promise<void> {
  const origin = (process.argv[2] ?? SITE.url).replace(/\/+$/, "");
  const siteWide: SeoIssue[] = [];
  console.log(`SEO audit of ${origin} (canonical origin ${SITE.url})\n`);

  const home = await get(`${origin}/`);
  if (home.status !== 200) siteWide.push({ rule: "origin", message: `${origin}/ answered ${home.status}${home.headers.get("location") ? ` → ${home.headers.get("location")}` : ""}; SITE.url must be the host that serves 200` });
  else siteWide.push(...(await auditBrandImages(await home.text(), origin)));

  const robots = await get(`${origin}/robots.txt`);
  const robotsText = robots.status === 200 ? await robots.text() : "";
  const sitemapLine = /^Sitemap:\s*(\S+)/im.exec(robotsText)?.[1];
  if (sitemapLine !== `${SITE.url}/sitemap.xml`) siteWide.push({ rule: "robots", message: `robots.txt Sitemap line is ${sitemapLine ?? "missing"}, expected ${SITE.url}/sitemap.xml` });
  if (/^Disallow:\s*\/\s*$/im.test(robotsText)) siteWide.push({ rule: "robots", message: "robots.txt blocks the whole site" });

  const sitemap = await get(`${origin}/sitemap.xml`);
  const urls = sitemap.status === 200 ? parseSitemapUrls(await sitemap.text()) : [];
  if (!urls.length) siteWide.push({ rule: "sitemap", message: `sitemap.xml answered ${sitemap.status} with no URLs` });
  const offOrigin = urls.filter((url) => !url.startsWith(`${SITE.url}/`) && url !== SITE.url);
  if (offOrigin.length) siteWide.push({ rule: "sitemap", message: `${offOrigin.length} sitemap URL(s) not on ${SITE.url}, e.g. ${offOrigin[0]}` });

  const findings = (await mapLimited(urls, CONCURRENCY, (url) => auditUrl(url, origin))).filter((finding) => finding.issues.length);

  for (const issue of siteWide) console.log(`SITE  [${issue.rule}] ${issue.message}`);
  for (const finding of findings) for (const issue of finding.issues) console.log(`PAGE  ${finding.url}\n      [${issue.rule}] ${issue.message}`);
  const problems = siteWide.length + findings.reduce((sum, finding) => sum + finding.issues.length, 0);
  console.log(`\n${urls.length} sitemap URLs checked, ${problems} problem(s).`);
  if (problems) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
