# Campaign brief: *Plain Answers, Free Help*

> Status: approved 2026-11-26. Owner: client marketing. Engineering hooks are in `.rag/goals.md`.



**1. Overview**
- **Name:** *Plain Answers, Free Help*
- **Summary:** Become the clearest independent place to understand VA benefits, starting with the December rate change and a free disability-rating calculator, and earn ad revenue from that traffic.
- **Primary objective (12 weeks):** 3,000 organic sessions/month by week 12 and AdSense approval by week 6.
- **Secondary:** 25 published, reviewed pages; 40% of sessions reaching a second page; zero accuracy complaints left unresolved after 5 business days.
- *Timing hook:* new VA compensation rates take effect each **December 1** (COLA). Searches for the new rates peak around then, so the rates page and calculator ship first. Note: as of 2026-11-26 VA.gov still lists the 2026 rates (effective December 1, 2025); update `src/content/rates/` the day VA publishes the new table.

**2. Audience**
- **Primary:** veterans aged 30–65 filing, increasing or appealing a disability claim, mostly on phones. Pain points: confusing "VA math", not knowing what they qualify for, and fear of claim sharks.
- **Secondary:** spouses and caregivers; transitioning service members (GI Bill, home loans); survivors (DIC).
- **Where they are:** Google search, r/VeteransBenefits, Facebook veteran groups, YouTube, VSO newsletters.
- **Stage:** awareness → consideration (research). The "conversion" is a return visit, an email signup, and pages per session.

**3. Messages**
- **Core:** "Plain-English answers about VA benefits. Free, independent, and checked against VA.gov."
- **Supporting:**
  - **Free help exists:** you never need to pay to file. We show where to get free accredited help (VSOs).
  - **Know your number:** calculate your combined rating and monthly payment in a minute.
  - **Every answer sourced:** each page links to VA.gov or the regulation and shows who reviewed it and when.
  - **No sign-up wall:** read everything free.
- **Proof:** the reviewer's name and accreditation, source links on every page, a correction log.
- **Tone:** calm, direct, respectful. No urgency tactics, no "secrets", no guaranteed outcomes.

**4. Channels (all organic)**

| Channel | Why | Format | Effort |
|---|---|---|---|
| SEO (site) | The highest-intent, lowest-cost traffic for this audience | Calculator, rate tables, benefit hubs, how-to guides | High |
| Reddit / Facebook groups | Where veterans ask these questions | Answer questions, link only when it truly helps; follow each group's rules | Medium |
| Email newsletter | Return visits and pageviews | Monthly "what changed" email (rates, deadlines) | Low–Medium |
| YouTube Shorts / social | Explain the calculator and the rate change | Short screen-recorded explainers | Medium |
| VSO / partner outreach | Backlinks and trust | Offer the calculator as a free resource | Medium |

No paid media: ad revenue per visit on this topic is lower than the cost to buy that visit.

**5. Content calendar (12 weeks)**

| Week | Content | Channel | Notes |
|---|---|---|---|
| 1 | Disability pay rates page (update to the new table when VA publishes it); disability calculator | Site | Must go live first; rates verified against VA.gov by the reviewer |
| 1 | About, editorial policy, privacy, terms, contact, ad disclosure | Site | Required before applying to AdSense |
| 2 | Hubs: disability compensation, healthcare, GI Bill, home loans | Site | Each links to the tools |
| 2 | Calculator walkthrough | Reddit / FB / Shorts | Only after the calculator is live |
| 3 | Guides: how to file, intent to file, the C&P exam | Site | |
| 4 | Guides: increases, secondary conditions, PACT Act | Site | **Apply to AdSense** (≈15 quality pages) |
| 5 | Appeals: HLR, supplemental claim, Board appeal | Site | |
| 6 | Pension, DIC/survivors, VR&E | Site | AdSense approval target |
| 6 | Newsletter #1: rate change recap | Email | Needs the signup form (phase 2) |
| 7–8 | State benefits pages for the top 5 states by veteran population | Site | Data must be sourced per state |
| 9 | "Free accredited help near you": how to find a VSO | Site | |
| 10 | Refresh weeks 1–4 pages; add FAQs from Search Console queries | Site | |
| 11 | Partner outreach: offer the calculator to VSO/county offices | Outreach | Backlinks |
| 12 | Review metrics; decide on Mediavine application | n/a | Needs ≥1,000 sessions/month |

20% of slots are left open for news (rule changes, deadlines).

**6. Content assets**
- **Must-have:** rates page, calculator, 8 benefit hubs, ~12 how-to guides, trust pages (about, editorial policy, reviewer bios, disclosure, privacy, terms, contact).
- **Nice-to-have:** state pages, glossary, newsletter, Shorts.

**7. Metrics**

| KPI | Target | Tracked by |
|---|---|---|
| Organic sessions/month | 3,000 by week 12 | GA4 + Search Console |
| AdSense | Approved by week 6 | AdSense |
| Page RPM | Baseline set in month 1, then +20% by layout testing | AdSense |
| Pages per session | ≥ 1.6 | GA4 |
| Calculator completions | Tracked from week 1 | GA4 event |
| Core Web Vitals | CLS < 0.1 with ads on, LCP < 2.5 s | Search Console |
| Accuracy | Corrections closed ≤ 5 business days | Correction log |

Reporting: weekly traffic snapshot, monthly revenue and content review.

**8. Budget:** no paid media. Costs are content review time and optional tools (newsletter service). Keep 10–15% of the reviewer's hours for corrections.

**9. Risks and mitigations**

| Risk | Mitigation |
|---|---|
| Visitors or Google read the site as official VA | Independence banner on every page; no VA seal, no "official" wording; About page explains funding; client to consider a name without "VA" before buying ads or a domain |
| AdSense rejection (thin or YMYL content) | Apply only after ≈15 reviewed, sourced pages and complete trust pages |
| Outdated rates or rules | Rates stored as dated, sourced data; a yearly Dec 1 update checklist; last-reviewed date on each page |
| Ads from paid "claim consultants" targeting veterans | Block those advertisers and categories in AdSense; editorial pages state you never need to pay to file |
| Search algorithm swings | Diversify with email and community; prioritize tools that earn links |

**10. Next steps:** confirm the reviewer's name and credentials; client decision on the brand name; client creates AdSense, GA4 and Search Console accounts.
