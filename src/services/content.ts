import type { Metadata } from "next";
import { GUIDES } from "@/content/guides";
import { getReviewer } from "@/content/reviewers";
import { SITE } from "@/content/site";
import { DIRECTORY_PATH, STATES, statePath } from "@/content/us-states";
import type { Guide } from "@/types/domain";

const STATIC_PATHS = [
  "/",
  "/benefits",
  "/guides",
  "/tools/va-disability-calculator",
  "/rates/disability-compensation",
  "/free-help",
  DIRECTORY_PATH,
  "/about",
  "/editorial-policy",
  "/advertising-disclosure",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export const guidePath = (guide: Pick<Guide, "kind" | "slug">) => `/${guide.kind === "benefit" ? "benefits" : "guides"}/${guide.slug}`;

/** Every page that exists, drafts included. */
export function listAllPaths(): string[] {
  return [...STATIC_PATHS, ...GUIDES.map(guidePath), ...STATES.map(statePath)];
}

/** Pages for the sitemap: drafts are excluded until a reviewer signs them off. */
export function listPublicPaths(): string[] {
  return [...STATIC_PATHS, ...GUIDES.filter((guide) => guide.status === "reviewed").map(guidePath), ...STATES.map(statePath)];
}

const DYNAMIC_SECTIONS = ["/benefits/", "/guides/", `${DIRECTORY_PATH}/`] as const;

/**
 * True when `pathname` is under a dynamic content section but names a slug that does not exist.
 * Proxy uses it to return a real 404 before the prerendered shell streams with a 200.
 */
export function isUnknownContentPath(pathname: string): boolean {
  const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (!DYNAMIC_SECTIONS.some((prefix) => normalised.startsWith(prefix))) return false;
  return !listAllPaths().includes(normalised);
}

export function pageMetadata({ title, description, path, index = true }: { title: string; description: string; path: string; index?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: "website" },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export function guideMetadata(guide: Guide): Metadata {
  return {
    ...pageMetadata({ title: guide.title, description: guide.summary, path: guidePath(guide), index: guide.status === "reviewed" }),
    openGraph: { title: guide.title, description: guide.summary, type: "article", modifiedTime: guide.updatedOn },
  };
}

type JsonLd = Readonly<Record<string, unknown>>;

export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    description: `${SITE.tagline} ${SITE.independence}`,
  };
}

export function guideJsonLd(guide: Guide): JsonLd {
  const reviewer = getReviewer(guide.reviewerSlug);
  const section = guide.kind === "benefit" ? "Benefits" : "Guides";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.summary,
        dateModified: guide.updatedOn,
        publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}${guidePath(guide)}`,
        citation: guide.sources.map((source) => source.url),
        ...(reviewer && guide.reviewedOn
          ? { reviewedBy: { "@type": "Person", name: reviewer.name, description: reviewer.credentials }, lastReviewed: guide.reviewedOn }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: section, item: `${SITE.url}/${section.toLowerCase()}` },
          { "@type": "ListItem", position: 3, name: guide.title, item: `${SITE.url}${guidePath(guide)}` },
        ],
      },
      ...(guide.faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: guide.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
            },
          ]
        : []),
    ],
  };
}

export function calculatorJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "VA disability rating and payment calculator",
    url: `${SITE.url}/tools/va-disability-calculator`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: SITE.name },
  };
}

/** Serialises JSON-LD for a <script> tag, escaping `<` so content cannot close the tag. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}
