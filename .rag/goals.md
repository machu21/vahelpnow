# Goals

Status: `[ ]` open · `[~]` in progress · `[x]` done and passed the Test Engineer gate.

**Product (since 2026-11-26):** independent veterans-benefits information site, monetized with display ads. Organic traffic only. Campaign brief: `docs/campaign-plan.md`. Ads runbook: `docs/ads-operations.md`.

## Campaign targets (12 weeks from launch)
- Organic sessions ≥ 3,000/month by week 12 (GA4 + Search Console)
- AdSense approved by week 6
- 25 reviewed pages; pages/session ≥ 1.6; CLS < 0.1 with ads on
- Accuracy: corrections closed ≤ 5 business days

## Build: done
- [x] Staffing product removed; engine kept (ADR-010)
- [x] Trust layer: independence bar, crisis line on every page, About / Editorial policy / Ad disclosure / Privacy / Terms / Contact / Free help
- [x] Guide content model with sources, reviewer, draft status; drafts noindexed and excluded from sitemap and assistant
- [x] 4 benefit hubs + 4 guides written as drafts from verified VA.gov pages
- [x] VA disability calculator (VA whole person method) + 2026 rates page from VA.gov data
- [x] Ad placements, reserved space, ads.txt, AdSense loader, consent defaults, ad-aware CSP
- [x] Chat repurposed: rates + reviewed guides only, crisis detector before any model call
- [x] Unit + E2E (desktop and phone), axe, CLS and phone-overflow checks
- [x] Accredited representative directory: VA lists synced before each build, state pages, client finder, no ads (2026-11-28)
- [x] American visual identity: navy/red/white/gold, flag stripes, star logo, Libre Franklin display (2026-11-28)
- [x] Bolder patriotic surfaces, AI photography, informational homepage (ADR-013, 2026-12-01)

## SEO (ADR-014, 2026-12-09)
- [x] Canonical host fixed (www), full metadata and share cards on every page, linked JSON-LD graph, dated sitemap with images, thin state pages noindexed, preview builds blocked, live audit (`npm run seo:audit`). Gate 2026-12-09: typecheck, lint, 221 unit, build, 125 E2E green; audit of the local build 67 URLs / 0 problems (live site before deploy: 212 problems)
- [x] Search Console verified 2026-12-10: Domain property `vahelpnow.com` via a `google-site-verification` TXT record at Namecheap (DNS host). `NEXT_PUBLIC_GSC_VERIFICATION` stays blank. Keep the TXT record
- [x] Sitemap submitted in Search Console 2026-12-10. It showed "Couldn't fetch" with no "Last read" before Google's first read; the URL Inspection live test passed and a Playwright crawl as Googlebot found all 68 URLs at 200. If it still says "Couldn't fetch" after 48 h, remove and resubmit
- [ ] Owner: Bing Webmaster Tools (import from Search Console)
- [x] Run `npm run seo:audit` against production after the next deploy (2026-12-09: 67 URLs, 0 problems)
- [ ] Per-rating rate pages (e.g. what 70% pays with each household), generated from the rate table
- [ ] Reviewer bio page and `Person` reviewer markup once the reviewer exists (E-E-A-T)

## Owner actions (blocking launch)
- [ ] Name the reviewer (veteran or VA-accredited rep) and add them to `src/content/reviewers.ts`
- [ ] Reviewer signs off the 8 draft pages and the 2027 rate table (`verifiedBy`)
- [ ] Brand-name decision (risk: "VA" in the name)
- [ ] Counsel review of Privacy and Terms (drafts)
- [x] GA4 live 2026-12-10: measurement ID `G-YTQZQB0MV5` (Google tag `GTM-TN5PCFJT`, enhanced measurement on) in Vercel `NEXT_PUBLIC_GA_ID` (Production only). Checked on www: gtag loads, `page_view` sent for the first load and for client-side navigation
- [ ] Create AdSense account; set the AdSense vars (`.env.example`). Search Console: done 2026-12-10
- [ ] Directory: create a Vercel deploy hook, set `VERCEL_DEPLOY_HOOK_URL` and `CRON_SECRET`; confirm VA's download works from Vercel's build servers
- [ ] Counsel: confirm republishing VA's accreditation lists (names, cities, phones) and the removal process
- [x] Replace the 2026 rate table with VA's December 1, 2026 ("2027") rates: `rates/2027.ts`, copied 2026-12-09, checked against 2026 by COLA (ADR-015)
- [ ] Reviewer verifies the 2027 rate table and sets `verifiedBy`. VA corrected 80% "with 1 parent" to $2,323.83; copied 2026-12-30 after comparing all 122 amounts with VA's page
- [x] Generate images: 7 slots generated with `npm run images:generate`, reviewed by eye, disclosed in the editorial policy (2026-12-01)

## Content backlog (from the campaign calendar)
- [ ] Hubs: pension, DIC/survivors, VR&E
- [ ] Guides: increases, secondary conditions, PACT Act claims, Higher-Level Review, Supplemental Claim, Board Appeal (each with verified deadlines)
- [ ] State benefits pages, top 5 states
- [ ] Bilateral factor in the calculator (needs a verified source)

## Phase 2
- [ ] Newsletter signup (provider choice; needs a backend endpoint)
- [ ] Reviewer bio pages `/reviewers/[slug]` (add when the first reviewer exists)
- [ ] Mediavine/Raptive migration when traffic qualifies

## Quality gate
- [x] `tsc --noEmit` clean
- [x] Vitest suite green
- [x] `next build` green
- [x] Playwright E2E green (desktop + phone)

## Content expansion (AdSense "low value content" rejection, 2026-12-27)
- [x] Rewrite the 8 drafts in depth (`src/content/guides/`)
- [x] Add 7 guides as unlisted drafts: va-disability-rating-increase, secondary-service-connection, pact-act, supplemental-claim, higher-level-review, board-appeal, and the pension hub
- [x] Second fact-check of all 15 against saved VA.gov text, E2E run and a visual check on phone and desktop (2026-12-28)
- [~] Google Form for the reviewer: `scripts/reviewer-form.gs` now builds one form for all 16 pages, submitted once, with a halfway stop for two reviewers (checked with a stand-in, not yet run in Google). The first form, one submission per guide, is live and opens without sign-in; its script is in commit afdd0a1
- [x] Short review form: `scripts/short-review-form.gs`, two questions per guide in two parts of 8 (the client found the longer forms too long and confusing, 2026-12-29). Use this one. In use; first answers 2026-12-29. The detailed checks stay in the longer script and the checklist doc for our own use
- [x] Review results, part 2 (Jose Mendoza, U.S. Navy veteran, form of 2026-12-29): all 8 pages approved and published 2026-12-30: decision-reviews, supplemental-claim, higher-level-review, board-appeal, health-care, gi-bill (after short classes were added), home-loans, pension. The owner confirmed on 2026-12-30 that he is a Navy veteran and that he checked the pension page
- [ ] Part 1 of the review (8 pages: disability-compensation, 5 claim guides, pact-act and the 2027 rate table) still needs a veteran or accredited reviewer
- [x] Known gaps in part 1 fixed before review (2026-12-30): bilateral factor, secondary conditions made worse (38 CFR 3.310), rating reductions and protections, one intent to file per benefit, Gulf War illness and Camp Lejeune, diagnosis wording for presumptive conditions
- [x] Health copays moved to VA's rates effective January 1, 2027 (page updated by VA 2026-12-28; the amounts we list did not change)
- [~] Google Form for readers who are not veterans or accredited: `scripts/reader-form.gs` (feedback only, never counts as a review). Routes and links checked with a stand-in, not yet run in Google
- [ ] Named reviewer signs off each page; only then reapply to AdSense
- [ ] Before most guides are reviewed: send the assistant only the guides a question needs. All 15 make a prompt of about 27,000 tokens (1,500 today), and `CHAT_DAILY_TOKEN_BUDGET` (1.5M, prompt included) would run out after about 55 messages a day
- [ ] Yearly figures typed by hand in guides: re-check GI Bill each August 1, pension each December 1, health copays each January 1
