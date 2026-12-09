# Changes (ADRs, migrations, refactors, dependencies)

Newest first. Each entry: date, agent, decision, why, consequences.

---

## ADR-016 · 2026-12-10 · Senior Developer (lead), Test Engineer · Favicons Google can show in Search
**Found live:** the home page linked only `icon.svg` (plus the 180px apple-touch icon), and `/favicon.ico` answered a 404 HTML page. Google's favicon service had no icon for the site yet (it hadn't crawled), and Search Console showed the default globe.
**Decision:** `src/app/favicon.ico` (16/32/48 px, PNG-encoded entries) and `src/app/icon1.png` (192 px, a multiple of 48 as Google recommends) are rasterised from `src/app/icon.svg`, which stays the browser-tab icon. Next.js links all of them from the root layout. The Organization logo (`/logo.png`, 512 px, navy square that reads on white) was already correct. If `icon.svg` changes, regenerate both files from it with sharp.
**Checks:** `readIconLinks`, `auditSearchIcons` and `organizationLogoUrl` in `src/lib/seo-audit.ts`: a `rel="icon"`, `/favicon.ico` linked, a square raster icon at a multiple of 48 px, and every icon file plus the logo answering 200 with an image type. Run by `tests/e2e/seo.spec.ts` and by `npm run seo:audit` against production (the audit flagged all three gaps on the live site before this deploy).
**Consequences:** Google shows a site's favicon in results only after it crawls the home page, and the brand logo comes from the Organization markup; neither can be forced. Search Console's property icon follows Google's favicon cache.

## ADR-015 · 2026-12-09 · Marketing Specialist (lead), Senior Developer · 2027 rate table (effective December 1, 2026), current-table module, cell notes
**Decision:** `src/content/rates/2027.ts` holds VA's table effective December 1, 2026 (VA.gov calls these the "2027" rates; page last updated December 2, 2026), copied verbatim on 2026-12-09. `src/content/rates/current.ts` now owns `CURRENT_RATES` (was exported from `2026.ts`), so next December's switch is one line; every consumer imports from it. `2026.ts` stays as history and as the baseline for the transcription check.
**Verification:** `tests/unit/va-math.test.ts` derives VA's cost-of-living factor from the 100% veteran-alone row (1.036) and requires every 2027 amount to be within $3 of last year's × factor, which catches a mistyped digit; a one-off check also confirmed cents are consistent within each rating and the 100% rows are within 2 cents. `verifiedBy` stays null until the reviewer checks the table.
**Anomaly on VA's page:** 80% "With 1 parent (no spouse or children)" is printed as $2,383.83. Every other 80% row adds $146 per parent (which would give $2,323.83). Two independent reads of the page showed the same figure, so we copy it as printed and do not correct it. New `RateTable.cellNotes` carries a caution for such cells: the rates page marks the cell with `*` and prints the note under the table, the calculator adds it to the estimate notes (`cellNote()` in `services/va-math.ts`), and the assistant's knowledge pack repeats it. The test fails if a noted cell starts matching the pattern (VA fixed it: re-copy and drop the note) or if an un-noted cell stops matching.
**Also:** the disability compensation hub's "took effect on" sentence now names December 1, 2026; `tests/unit/content-and-rag.test.ts` checks such sentences against `CURRENT_RATES`. Chat mock and E2E amounts updated ($2,032.55 at 70% with a spouse; $369.50 at 20%).

## ADR-014 · 2026-12-09 · Marketing Specialist (lead), Senior Developer · Technical SEO: canonical host, linked structured data, share cards, sitemap dates, live audit
**Found live:** `SITE.url` was `https://vahelpnow.com`, which Vercel 308-redirects to `https://www.vahelpnow.com`. Every canonical, `og:url`, sitemap `<loc>` and the robots `Sitemap:` line pointed at a redirect, so Search Console would treat the whole sitemap as "Page with redirect". Only the home page had an `og:image` (a page-level `openGraph` replaces the parent's, file images included), and other pages sent a small `summary` X card.
**Decision:** `SITE.url` is now the www origin (the host that answers 200). `pageMetadata()` sets canonical, full Open Graph (url, siteName, locale, default card) and `summary_large_image` on every page; the root layout sets indexable robots with `max-image-preview:large`/`max-snippet:-1` and optional Bing verification (`NEXT_PUBLIC_BING_VERIFICATION`). Home page has its own metadata (absolute title, 158-character description that keeps the independence statement). Calculator and rates titles were shortened to fit `<title>` limits.
**Structured data:** `src/services/structured-data.ts` replaces the JSON-LD in `services/content.ts`. One linked graph per page with stable `@id`s: Organization (raster `/logo.png`, `publishingPrinciples`/`correctionsPolicy` → editorial policy, editorial contact point) and WebSite (site name + `alternateName`) in the root layout; WebPage/CollectionPage/AboutPage/ContactPage + BreadcrumbList on every other page; Article (author/publisher = Organization, `datePublished` from the new `Guide.publishedOn`, images, citations) + FAQPage on guides; WebApplication on the calculator; ItemList on index pages. `reviewedBy`/`lastReviewed` moved from Article to WebPage, where schema.org defines them. Rendered with `<JsonLdScript>` (`components/ui/json-ld.tsx`). No ratings, reviews or Person markup for directory listings.
**Share cards:** `components/visuals/share-card.tsx` draws every OG image; segment `opengraph-image.tsx` files for guides, benefit hubs, state directory pages (state name only, so no snapshot read at request time), calculator and rates. `/logo.png` route and `apple-icon.tsx` reuse the mark. `isUnknownContentPath()` treats `/<section>/<slug>/opengraph-image` as `/<section>/<slug>` so the 404 proxy lets known cards through.
**Sitemap/robots:** `src/services/indexing.ts`. `<lastmod>` comes from content dates (guide `updatedOn`, rates `retrievedOn`, directory `syncedAt`, document `updatedOn`), never the build time; pages without a dated source get none. Image sitemap entries for reviewed photos. `changefreq`/`priority` dropped (Google ignores them). State pages with no listings are noindexed and left out (thin content). Vercel preview/development builds serve `Disallow: /`.
**Audit:** `src/lib/seo-audit.ts` (pure rules: title ≤ 70, description 50–160, canonical = sitemap URL, no noindex, one h1, og:image on origin, JSON-LD parses, site graph present, breadcrumbs except home). Used by `tests/e2e/seo.spec.ts` against the local build and by `npm run seo:audit` (`scripts/seo-audit.ts`) against production, which also fails when the origin redirects or robots names another sitemap.
**Consequences:** new pages call `pageMetadata()` and render a graph from `services/structured-data.ts`; a page with an h1 count other than one, or a new long title, fails E2E. Changing the Vercel primary domain requires changing `SITE.url` the same day and running `npm run seo:audit`. Playbook: `docs/seo-playbook.md`.

## ADR-013 · 2026-12-01 · Front-End Engineer · Bolder patriotic surfaces, AI photography, informational homepage
**Decision:** Owner asked for a more patriotic look, photos of veterans and a more informational site. Header, page intros (`PageIntro`) and guide/benefit headers are now navy (`bg-ink`) with a faint `star-field` texture (the Star motif repeated, navy only); the independence bar is `ink-deep` #06142b; `flag-stripes` moved to the bottom edge of the sticky header so they show on every page. New tokens `ink-deep`, `ink-raised` (#15305a, dividers/cards on navy). `Section` gains a `signal` tone (Old Glory red band, white text only). Footer column titles are gold. Fixed `GuideList` hover, which showed red numerals and arrows on navy (breaks the contrast rule); they are gold now.
**Images:** `npm run images:generate [slots…]` (`scripts/generate-images.ts`) calls Gemini (`gemini-3-pro-image`, override `GEMINI_IMAGE_MODEL`) with each slot's prompt plus `ART_DIRECTION`, then crops to the slot size with sharp (now a devDependency) and writes `.webp` to `public/images/`. A slot only uses its file once the file is listed in `REVIEWED_FILES` (checked by eye: hands, faces, text, insignia, brand logos). Seven slots are live: hero, filing, freeHelp and the four hubs. The editorial policy has an Images section: the photos are AI-generated and the people shown are not real veterans. (A per-photo "AI-generated image" caption shipped briefly and was removed the same day at the owner's request.) `tests/unit/images.test.ts` checks each live slot's file exists at the slot size.
**Homepage:** navy hero with photo and three quick facts; benefit photo cards (`BenefitCards`, also on `/benefits`); five-step claim walkthrough; 2026 veteran-alone rates grid (`veteranAloneRates()` in `services/va-math.ts`); red "numbers to keep handy" band; homepage FAQ. All text lives in `src/content/home.ts` and only restates our guides, citing the same VA.gov source (`SOURCES` now exported from `content/guides.ts`); `tests/unit/home.test.ts` enforces that FAQs are quoted word for word and step sources appear in the linked guide.
**Consequences:** text placed inside `PageIntro` children sits on navy and must use paper/star colours, never ink, mute or signal. Ads unchanged (homepage still has one placement).

## ADR-012 · 2026-11-28 · Back-End Engineer · Accredited representative directory from VA's published lists
**Decision:** `/accredited-representatives` (hub) and `/accredited-representatives/[state]` (50 states, DC, 5 territories) list VA-accredited VSO representatives, attorneys and claims agents. Source: VA OGC's four "Excel" downloads (POST `attorneyexcellist.asp`, `caexcellist.asp`, `repexcellist.asp`, `orgsexcellist.asp`), which are Windows-1252 HTML tables. VA refreshes them Mon/Wed/Fri evenings; there is no API.
**Pipeline:** `scripts/sync-accreditation.ts` (npm `accreditation:sync`, also `prebuild --if-stale=12`) downloads, parses (`services/accreditation/parse.ts`), joins reps to VSOs on registration number, normalises ZIP/phone/state/date, rejects column changes and truncated lists (`MINIMUM_ROWS`), and writes `.data/accreditation.json` (gitignored: people's contact details never enter git). `services/accreditation/directory.ts` reads it with `readFileSync` (static prerender; `turbopackIgnore` stops whole-project tracing) and re-validates with Zod. Vercel Cron (`vercel.json`, Tue/Thu/Sat 11:00 UTC) hits `/api/cron/rebuild-directory`, which calls `VERCEL_DEPLOY_HOOK_URL`; a failed sync fails the build and the last good deployment stays live.
**Privacy and trust:** only fields VA publishes; no per-person pages; searches run in the browser; removal requests go in `content/accreditation-suppressions.ts`; corrections go to VA OGC. No ads on directory pages. Sample fixture (`tests/fixtures/accreditation-snapshot.json`, `sample: true`, 555-01xx numbers) is used by E2E and dev without a snapshot, and the loader refuses sample data when `VERCEL_ENV=production`.
**Also:** primary nav gains "Find a rep"; desktop nav now starts at `xl` (six links crowded the header at 1024px). Free help links to the directory; privacy policy gained a directory section. Sync dates display in U.S. Eastern time.
**Data on 2026-11-28:** 8,738 VSO reps, 5,229 attorneys, 715 claims agents, 87 VSOs; 225 listings have no U.S. state.

## ADR-011 · 2026-11-28 · Front-End Engineer · American visual identity (navy, Old Glory red, white, gold)
**Decision:** Owner asked for a United States / veterans design. Tokens in `globals.css` now map `ink` to navy #0b1f3f, `signal` to Old Glory red #b31942 (gradient to #cc2a4b, hover `signal-deep` #861231), `stone` to parchment #f5f2ea, plus new `star` gold #f2c14e. Display type is Libre Franklin (`--font-display`, used by `text-display` and the wordmark); body stays Geist. New `flag-stripes` utility (red/white/red, 6px) sits under the independence bar and on top of the footer. Logo is a navy/red chevron V with a star in the notch; `Eyebrow` leads with a `Star` (red on light, gold on navy).
**Contrast rules:** white text only on red CTAs (5.1:1+); red text is fine on white (6.7:1) but never on navy (2.4:1); gold is for navy backgrounds only.
**Not done, on purpose:** no VA seal, federal seal, eagle insignia, USWDS look-alike or "official website of the United States government" banner. These would break the independence hard rule and AdSense's misrepresentation policy.

## ADR-010 · 2026-11-26 · Senior Developer · Pivot: independent veterans-benefits site monetized by ads
**Decision:** The site is about VA (veterans') benefits, not virtual assistants. All staffing routes, content, forms, booking service and the `consultation_requests` table were removed. Kept: design system, image-slot pipeline, analytics, CSP, proxy 404 pattern, rate limiting, chat engine, copy-lint, `.rag`.
**New IA:** `/benefits/[slug]` hubs and `/guides/[slug]` how-tos (typed `Guide` records in `src/content/guides.ts` with sources, reviewer, status), `/tools/va-disability-calculator`, `/rates/disability-compensation`, trust pages (`/about`, `/editorial-policy`, `/advertising-disclosure`, `/privacy`, `/terms`, `/contact`, `/free-help`).
**YMYL rules:** guides start as `status: "draft"` (visible "Draft, awaiting expert review" note, `noindex`, excluded from sitemap and assistant). Only a named reviewer in `src/content/reviewers.ts` can move a page to `reviewed`.
**Data:** `src/content/rates/2026.ts` copied verbatim from VA.gov (effective 2025-12-01, retrieved 2026-11-26). VA had not published 2027 rates on that date. `services/va-math.ts` follows VA's explanation (whole person method, whole-number intermediate values, final round to 10). The bilateral factor is not implemented: VA's explainer page doesn't cover it and eCFR blocked automated fetches.
**Ads:** `lib/ads/config.ts` placement allow-list (no ads on trust/legal/help pages, never in the calculator, ≤3 per page, fixed reserved heights), `AdSlot` lazy units, `/ads.txt` route, AdSense loader, Google consent tool + Consent Mode v2 defaults. CSP stays strict without ads; with `NEXT_PUBLIC_ADSENSE_CLIENT` set it allows any HTTPS script/frame/image/connect origin because Google publishes no fixed ad-serving host list.
**Trust layer:** independence bar on every page, Veterans Crisis Line in every footer and in the chat panel.
**Chat:** knowledge pack = VA rates + reviewed guides only; deterministic crisis detector on client and server runs before any model call or rate limit.
**Consequences:** E2E builds with `NEXT_PUBLIC_ADS_PREVIEW=true`. Route-group folder kept as `(marketing)` (Windows lock prevented rename; groups don't affect URLs).

## ADR-009 · 2026-11-26 · Back-End Engineer · Website assistant (Gemini) with layered rate limits
**Decision:** `POST /api/chat` streams replies from Google Gemini (`@google/genai` 3.6.1, model via `GEMINI_MODEL`, default `gemini-3.8-flash`). Logic lives in `lib/chat/handler.ts` with injected deps; `route.ts` only wires them. Grounding comes from `services/chat-knowledge.ts`, built from `src/content/*`, so the bot can only quote published facts.
**Rate limiting (10 layers):** request shape → same-origin + UA → honeypot + first-message timing → per-client burst/hour/day (hashed IP) → per-session cap (HMAC cookie) → session minting cap → one reply in flight per session (lock) → global daily message and token budget → `maxOutputTokens` 800. Policy in `services/chat-limits.ts`; thresholds via `CHAT_LIMIT_*` env.
**Store:** `lib/rate-limit/` replaces the old in-memory limiter: `RateLimitStore` interface, memory store (dev/tests) and Upstash Redis store (atomic Lua scripts). Booking and apply actions moved onto it. The chat fails closed on Vercel production without Upstash.
**Why:** Owner chose Gemini, Vercel and no Turnstile. Serverless memory is per instance, so production limits need a shared store; the global budget caps cost even under distributed abuse.
**Consequences:** New env vars (see `.env.example`). Chat transcripts are not stored; privacy policy updated. `x-forwarded-for` first hop is trusted as the client IP: correct behind Vercel, not behind an arbitrary proxy.
**Also:** Pricing table replaced by a stacked list below `md` (a wide table widened the mobile layout viewport and pushed fixed UI off-screen).

## ADR-008 · 2026-11-26 · Senior Developer · 404s for unknown slugs via Proxy
**Decision:** `src/proxy.ts` rewrites unknown `/roles/*`, `/insights/*`, `/industries/*` slugs to `/404`, using `isUnknownContentPath()` from `services/content.ts`.
**Why:** With `cacheComponents`, the prerendered shell streams a 200 before `notFound()` runs, and `dynamicParams` is unavailable.
**Consequences:** New dynamic sections must be added to `DYNAMIC_SECTIONS` and the proxy `matcher`.

## ADR-007 · 2026-11-26 · Front-End Engineer · Image slots with branded fallbacks
**Decision:** All photography goes through `EditorialImage` + `src/content/images.ts`. A slot renders its SVG fallback until `src` is set. Prompts and art direction live beside the slot.
**Why:** No image-generation tool in the build environment, and the owner wants AI imagery. Fixed aspect boxes keep CLS at zero when images arrive.

## ADR-006 · 2026-11-26 · Senior Developer · Analytics through dataLayer
**Decision:** `lib/analytics.ts` exposes a typed `track()`; server-rendered CTAs use `data-track-location` and one delegated client listener. GA4 loads only when `NEXT_PUBLIC_GA_ID` is set.
**Why:** Keeps CTAs as Server Components and stays vendor-neutral (GTM, GA4, Plausible).
**Rule:** Never send personal data in event properties.

## ADR-005 · 2026-11-26 · Senior Developer · Front-end-only phase
**Decision:** Owner asked for no backend database yet. Supabase code stays in place but unconfigured; bookings use the in-memory repository and applications are validated but not stored.
**Consequences:** Leads are lost on restart. Persistence is a launch blocker tracked in goals.md.
**Also:** Shared `components/ui/form-field.tsx` extracted from the booking form for reuse by the apply form. Security headers and CSP added in `next.config.ts`. `@axe-core/playwright` added.

## ADR-004 · 2026-11-26 · Back-End Engineer · Booking repository with in-memory fallback
**Decision:** `src/services/booking.ts` takes a `BookingRepository` interface. `src/lib/supabase/booking-repository.ts` implements it against Supabase; an in-memory implementation is used when `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are unset.
**Why:** The site must build and run locally before a Supabase project exists, and the service must be unit-testable without network.
**Consequences:** Bookings made without env vars are lost on restart. The server logs a warning once per process.

## ADR-003 · 2026-11-26 · Senior Developer · Content as typed data, not MDX
**Decision:** Roles, case studies and insights live in `src/content/*.ts` as typed records. Pages are generated with `generateStaticParams`.
**Why:** Type-checked content, simple copy-lint coverage, and a clean path to moving records into Supabase later without changing components.
**Consequences:** Long-form articles are limited to structured sections (heading + paragraphs). Revisit MDX if editors need rich formatting.

## ADR-002 · 2026-11-26 · Senior Developer · Supabase schema v1
**Migration:** `supabase/migrations/20261126000000_init.sql`
- `consultation_requests`: lead capture, unique `idempotency_key`, RLS with anon insert only.
- `project_memory`: `.rag/` entries with `vector(1536)` embedding, RLS with no anon access, `match_project_memory()` RPC.

## ADR-001 · 2026-11-26 · Senior Developer · Project structure and dependencies
- Moved `app/` to `src/app/`. Path alias `@/*` → `./src/*`.
- Added: `zod@3`, `@supabase/supabase-js`. Dev: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test`, `tsx`, `@types/node@24`.
- Kept the starter's `cacheComponents` and `partialPrefetching` flags. All request-time reads must be inside `<Suspense>`.
