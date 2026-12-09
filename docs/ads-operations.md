# Ads operations runbook

How ads are set up, what must be true before applying to AdSense, and how to move to a premium network later. Engineering details are in `src/lib/ads/config.ts` and ADR-010 in `.rag/changes.md`.

## 1. Before applying to AdSense
- [ ] At least ~15 pages with `status: "reviewed"` (named reviewer + date), each with sources.
- [ ] Trust pages live: About, Editorial policy, Advertising disclosure, Privacy, Terms, Contact.
- [ ] Privacy and Terms reviewed by counsel (they are drafts).
- [ ] Domain live on HTTPS, Search Console verified (done 2026-12-10: Domain property, DNS TXT record at Namecheap), sitemap submitted.
- [ ] Decide on the brand name (see risk below) before the domain is submitted.

## 2. Turning ads on
Set in Vercel, then redeploy (these are build-time values):

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_ADSENSE_CLIENT` | `ca-pub-…` from AdSense |
| `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE_1` | ad unit id (digits) |
| `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE_2` | ad unit id |
| `NEXT_PUBLIC_ADSENSE_SLOT_BELOW_CONTENT` | ad unit id |
| `NEXT_PUBLIC_ADSENSE_SLOT_BELOW_TOOL` | ad unit id |

Setting the client id also: loads the AdSense script, adds the `google-adsense-account` meta tag, writes `/ads.txt`, shows the footer "Privacy choices" link, and switches the CSP to the ad-compatible policy.

`NEXT_PUBLIC_ADS_PREVIEW=true` shows empty, labelled reserved boxes without AdSense. Use it for layout review and E2E only, never in production.

## 3. AdSense settings (do these in the AdSense UI)
- **Privacy & messaging:** create and publish the European regulations (GDPR) message and the U.S. state regulations message. This is the certified consent tool; the site's "Privacy choices" link reopens it.
- **Auto ads:** off for in-page placements. Anchor ads are acceptable on mobile. In-content auto ads would bypass our placement rules.
- **Blocking controls → General categories:** block sensitive categories that target veterans with financial pressure, including get-rich-quick, debt, payday lending, and anything about paid claim preparation.
- **Blocking controls → Advertiser URLs:** block paid VA-claim consultants as they appear. Review the ad review center weekly for the first 3 months.
- **Never** place ads inside the calculator, next to its buttons, on Free help, legal or trust pages. The code enforces this; don't add units through the AdSense UI that bypass it.

## 4. Moving to Mediavine or Raptive
1. Check eligibility (roughly 1,000+ sessions/month for Mediavine Journey; about 25,000 monthly pageviews for Raptive), then apply.
2. On approval, add their ads.txt lines to `ADS_TXT_EXTRA` (one per line or `;`-separated).
3. Replace the AdSense rendering in `src/components/ads/ad-slot.tsx` and the loader in `src/components/ads/ad-scripts.tsx` with the network's script. Keep the placement allow-list and reserved heights in `src/lib/ads/config.ts`.
4. Re-run `npm run test:e2e` (CLS and "no ads on trust pages" tests) before launch.

## 5. Yearly rate update (every December)
1. When VA publishes new rates, copy the table into a new `src/content/rates/<year>.ts` from https://www.va.gov/disability/compensation-rates/veteran-rates/ and point `CURRENT_RATES` at it.
2. Reviewer checks every figure and sets `verifiedBy`.
3. `npm test` (rate integrity tests), then deploy.

## Known risk
"VAHelpNow" includes "VA". The independence bar, footer, About page and share card all state the site is not affiliated with VA, but the client should consider a name without "VA" before buying a domain and applying to ad networks.
