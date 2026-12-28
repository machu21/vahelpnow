# SEO playbook

> Owner: Marketing Specialist. Technical setup: ADR-014 in `.rag/changes.md`. Updated 2026-12-09.

## 1. Where we stand

**Indexable today:** home, calculator, rates, free help, the directory hub, the state directory pages that have listings, the two index pages and the trust pages. **Not indexable:** all 8 benefit hubs and guides. They are drafts (`noindex`) until a named reviewer signs them off. This is the largest gap between us and the sites that rank. Google sees a calculator, a rate table and a directory, but none of the explanatory content.

**Fixed on 2026-12-09:**
- Canonical host. Every canonical and sitemap URL pointed at `vahelpnow.com`, which redirects to `www`. They now use `https://www.vahelpnow.com`.
- Share images. Before the fix, only the home page had one.
- Linked structured data on every page.
- Real `<lastmod>` dates and image entries in the sitemap.

## 2. What the code does (keep it this way)

| Area | Where | Rule |
|---|---|---|
| Titles, descriptions, canonical, OG, X card | `pageMetadata()` in `src/services/content.ts` | Every page. Title ≤ 70 chars with the `\| VAHelpNow` suffix; description 50–160 |
| Structured data | `src/services/structured-data.ts` | Organization + WebSite site-wide; WebPage + BreadcrumbList on every page; Article/FAQPage on guides; WebApplication on the calculator. Never add ratings, reviews or authors we don't have |
| Share cards | `src/components/visuals/share-card.tsx` + `opengraph-image.tsx` per section | New sections with their own audience get a card |
| Favicon and logo | `src/app/icon.svg`, `favicon.ico`, `icon1.png` (192px); `/logo.png` in the Organization markup | Google shows the favicon in results and the logo for the brand. Keep `/favicon.ico` and a raster icon at a multiple of 48px; regenerate both if `icon.svg` changes (ADR-016) |
| Sitemap, robots | `src/services/indexing.ts` | Only reviewed, non-thin pages. `lastmod` from content dates, never build time |
| Thin pages | State pages with no listings, drafts | `noindex, follow`, out of the sitemap |
| Checks | `tests/e2e/seo.spec.ts`, `npm run seo:audit` | E2E on every build; audit against production after every deploy |

## 3. Owner actions, in order

1. **Rate table: done 2026-12-09** (VA's December 1, 2026 table, ADR-015). The reviewer still needs to check it and set `verifiedBy`. Each December, add the new `src/content/rates/<year>.ts` and point `rates/current.ts` at it on the day VA publishes.
2. **Google Search Console. Verified 2026-12-10** as the Domain property `vahelpnow.com` (covers www and the bare domain) by a `google-site-verification` TXT record at Namecheap, which hosts the DNS. Keep that record next to the SPF record; `NEXT_PUBLIC_GSC_VERIFICATION` stays blank. Still to do: submit `https://www.vahelpnow.com/sitemap.xml`. Use URL Inspection → Request indexing for the calculator, rates page and directory hub.
3. **Bing Webmaster Tools.** Import the site from Search Console, or set `NEXT_PUBLIC_BING_VERIFICATION`, then submit the sitemap. Bing also supplies results to DuckDuckGo, Copilot and ChatGPT search.
4. **Name the reviewer.** The 15 drafts (8 linked, 7 unlisted) become indexable only after sign-off; an unlisted one is also linked from the site from then on. Add a reviewer bio page at the same time: E-E-A-T (named, credentialed reviewers) carries real weight for YMYL topics.
5. **Run `npm run seo:audit` after each deploy.** It exits non-zero on redirects, wrong canonicals, `noindex` in the sitemap, missing tags or broken JSON-LD.
6. **Domain.** Keep `www` as the Vercel primary domain. If you ever switch to the bare domain, change `SITE.url` the same day and run the audit.

## 4. Keyword map (one primary intent per page)

Search volumes are not listed: no keyword tool is connected (the Ahrefs plugin needs authorizing). Confirm demand in Search Console → Performance once impressions arrive.

| Page | Primary intent | Secondary |
|---|---|---|
| `/tools/va-disability-calculator` | va disability calculator | va combined rating calculator, va math calculator |
| `/rates/disability-compensation` | va disability rates [year] | va disability pay chart, 100 percent va disability pay |
| `/accredited-representatives/[state]` | accredited va representative [state] | vso near me, veterans service officer [city] |
| `/free-help` | free help filing a va claim | do i have to pay to file a va claim |
| `/benefits/disability-compensation` | how va disability compensation works | how va ratings combine |
| `/guides/how-to-file-a-va-disability-claim` | how to file a va disability claim | va disability claim evidence |
| `/guides/intent-to-file` | va intent to file | how long does an intent to file last |
| `/guides/va-claim-exam` | c&p exam | missed c&p exam, reschedule c&p exam |
| `/guides/decision-reviews` | higher-level review vs supplemental claim | va board appeal |
| `/benefits/health-care`, `/gi-bill`, `/home-loans` | va health care eligibility, gi bill benefits, va home loan | |

Each page targets its intent in the `<title>`, the H1, the first paragraph and the internal links pointing to it. Don't make two pages compete for the same intent.

## 5. Where we can win, and what to build next

Being #1 for the head terms ("va disability calculator", "va disability rates") means displacing VA.gov and established law-firm and veteran sites. Realistic order:

1. **Long-tail, data-backed pages.** One page per rating, such as "What a 70% rating pays", with every household amount, generated from the rate table. These match the exact queries and need no new claims beyond VA's table.
2. **State directory pages.** Few competitors list accredited reps by state with VA's data. Add a short, sourced paragraph per state only once it can be backed by a source.
3. **Guides once reviewed.** Then the content backlog in `.rag/goals.md` (increases, secondary conditions, PACT Act, HLR, supplemental, Board appeal), each with verified deadlines.
4. **Links.** Offer the calculator to VSOs, county veterans service offices and veteran nonprofits as a free resource (campaign week 11). One link from a VSO or `.gov`/`.edu` page outweighs many directory listings.
5. **Refresh.** In week 10, add FAQs drawn from the queries Search Console shows each page getting impressions for, only where a source supports the answer.

## 6. Never

- Buy links, swap links in bulk, or publish mass AI-spun pages.
- Mark up star ratings, reviews, authors or people that the page does not show.
- Use "official", "VA-approved" or "guaranteed" (copy lint blocks these), or anything that suggests we are VA.
- Index a draft or a thin page to chase traffic.
- Expect FAQ or HowTo rich results. Google limited FAQ results to authoritative government and health sites in 2023 and retired HowTo. We keep FAQ markup because it describes the page, but it won't add a rich result.
