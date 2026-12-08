/** Site identity and the safety/independence facts shown on every page. Change here, not in components. */
export const SITE = {
  name: "VAHelpNow",
  /** Spelled-out name for search engines' site-name feature. */
  alternateName: "VA Help Now",
  /**
   * Canonical origin, no trailing slash. Must be the host that answers 200: Vercel's primary domain is www and
   * the bare domain 308-redirects to it (checked 2026-12-09). `npm run seo:audit` fails if this drifts.
   */
  url: "https://www.vahelpnow.com",
  language: "en-US",
  email: "hello@vahelpnow.com",
  tagline: "Plain-English answers about VA benefits. Free, independent, and checked against VA.gov.",
  independence: "Independent site. Not affiliated with the U.S. Department of Veterans Affairs.",
  neverPay: "You never have to pay to file a VA claim.",
} as const;

/** Verified against veteranscrisisline.net on 2026-11-26. */
export const CRISIS_LINE = {
  name: "Veterans Crisis Line",
  call: "Dial 988 then press 1",
  callHref: "tel:988",
  text: "Text 838255",
  textHref: "sms:838255",
  chatHref: "https://www.veteranscrisisline.net/get-help-now/chat/",
  url: "https://www.veteranscrisisline.net/",
} as const;

export const VA_CONTACT = {
  site: "https://www.va.gov/",
  phone: "1-800-827-1000",
  phoneHref: "tel:18008271000",
  accreditedHelp: "https://www.va.gov/get-help-from-accredited-representative/",
  /** VA Office of General Counsel accreditation search and lists. Verified 2026-11-28. */
  accreditationSearch: "https://www.va.gov/ogc/apps/accreditation/index.asp",
  accreditationEmail: "ogcaccreditationmailbox@va.gov",
} as const;
