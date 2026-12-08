@AGENTS.md

# VAHelpNow: engineering operating manual

Independent website that explains U.S. veterans' (VA) benefits in plain English, funded by display ads. **Not affiliated with the U.S. Department of Veterans Affairs.** Next.js 16 (App Router, `cacheComponents`, `partialPrefetching`), TypeScript strict, Tailwind CSS v4. Campaign brief: `docs/campaign-plan.md`. Ads runbook: `docs/ads-operations.md`.

## Agent routing
Every task goes to one owner in `.claude/agents/`. Cross-cutting work names a lead and the reviewers.

| Work | Owner | Required reviewers |
|---|---|---|
| Routes, component boundaries, types, schemas | `senior-developer` | `test-engineer` |
| Components, layout, typography, a11y, ad slots | `frontend-engineer` | `senior-developer`, `test-engineer` |
| Route handlers, chat, rate limiting, ads.txt | `backend-engineer` | `senior-developer`, `test-engineer` |
| Tests, build gate, audits | `test-engineer` | `senior-developer` |
| Benefit hubs, guides, rate tables, SEO, campaign | `marketing-specialist` | `senior-developer` (data shape), `test-engineer` (copy lint), human reviewer (accuracy) |

No change in `src/` is done until the Senior Developer review checklist and the Test Engineer gate both pass.

## Mandatory memory loop (`.rag/`)
1. **Before coding:** `npm run rag -- "<target files or topic>"`. Read every hit in `mistakes.md` and `goals.md`.
2. **During coding:** structural change → ADR entry in `.rag/changes.md`.
3. **On any error or correction:** append to `.rag/mistakes.md` *before* retrying:
   `[YYYY-MM-DD] | [Agent] | [Context] | [Root Cause] | [Permanent Prevention Rule]`
4. **On completion:** update status in `.rag/goals.md` (`[ ]` open, `[~]` in progress, `[x]` done and gated).

`npm run rag:sync` upserts `.rag/` entries into the Supabase `project_memory` table when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set. Local keyword search needs no configuration.

## Commands
- `npm run dev`, `npm run build`, `npm run typecheck`, `npm run lint`
- `npm test`: Vitest unit tests
- `npm run test:e2e`: Playwright; builds with `NEXT_PUBLIC_ADS_PREVIEW=true` (run `npx playwright install chromium` once)
- `npm run rag -- "query"`: search project memory
- `npm run images:prompts`: print image-generation prompts
- `npm run images:generate -- [slots]`: generate slot photos with Gemini (paid; review each, then list it in `REVIEWED_FILES`)
- `npm run seo:audit`: crawl the live sitemap and check every page (run after each deploy; SEO playbook: `docs/seo-playbook.md`)
- `npm run accreditation:sync`: download VA's accreditation lists into `.data/` (runs automatically before `build` when older than 12 h)

## Layout
```
src/
├── app/
│   ├── (marketing)/      home, benefits/[slug], guides/[slug], tools/va-disability-calculator,
│   │                     rates/disability-compensation, free-help, about, editorial-policy, privacy, terms…
│   ├── ads.txt/          generated ads.txt
│   └── api/              chat, content revalidation
├── components/
│   ├── ui/               primitives
│   ├── sections/         header (independence bar), footer (crisis line), guide article, documents
│   ├── interactive/      client islands: calculator, chat, mobile nav, analytics
│   ├── ads/              AdSlot, AdSense loader, privacy-choices link (client)
│   └── visuals/          SVG fallbacks for image slots
├── content/              guides, rates/<year>.ts + rates/current.ts, reviewers, documents, site facts, images
├── services/             va-math, content (paths, page metadata), structured-data (JSON-LD), indexing (sitemap, robots), chat knowledge + limits
├── lib/                  ads config, chat (handler, crisis, providers), rate limit, schemas, copy lint, seo audit, rag
└── types/                domain interfaces
```

## Hard rules
- **Independence:** never imply the site is VA or government. The independence bar and footer statement stay on every page.
- **Crisis line:** Veterans Crisis Line (`CRISIS_LINE`) in every footer and the chat panel; crisis language in chat is answered by `lib/chat/crisis.ts` before any model call.
- **YMYL accuracy:** every claim backed by a listed VA.gov/eCFR source; rates copied verbatim with effective date; pages are `draft` (noindex, not in sitemap or chat) until a named reviewer signs off.
- **Directory:** accredited-representative data comes only from VA's lists via `npm run accreditation:sync` into `.data/` (never committed). Show only fields VA publishes, no per-person pages, no ads; honour `content/accreditation-suppressions.ts`; tests use the sample fixture.
- **Ads:** placements only through `lib/ads/config.ts`; never on trust/legal/help/directory pages or inside the calculator; reserved heights (CLS < 0.1); ≤ 3 per page.
- No `any`. Parse every external input with Zod.
- `'use client'` only in `src/components/interactive/` and `src/components/ads/`.
- Palette: navy `ink`, Old Glory red `signal`, white, gold `star` (navy backgrounds only). White text on red; never red text on navy. Patriotic motifs are limited to `flag-stripes`, `Star` (including the `star-field` texture, navy only) and the logo. Never use the VA seal, federal insignia or a USWDS/VA.gov look-alike.
- Accent gradient only on CTAs, active states, focus, progress, logo. Radius ≤ 2px. No shadows, glass, blobs, mesh gradients.
- Photos come only from `src/content/images.ts` slots, are AI-generated people (never real veterans' photos), and stay disclosed in the editorial policy (no per-photo caption, owner decision 2026-12-01).
- **SEO:** every page uses `pageMetadata()` and renders a JSON-LD graph from `services/structured-data.ts`; one `<h1>`; title ≤ 70 characters with the suffix, description 50–160. `SITE.url` must be the live primary domain (www). Never mark up ratings, reviews, authors or people that the page does not show.
- Banned copy (generic AI phrases and "official site", "VA-approved", "guaranteed", etc.) is enforced by `tests/unit/copy-lint.test.ts`.
