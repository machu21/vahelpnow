import { IMAGES } from "@/content/images";
import { getReviewer } from "@/content/reviewers";
import { SITE } from "@/content/site";
import { guidePath, SHARE_IMAGE } from "@/services/content";
import type { DocumentPage, Guide, Source } from "@/types/domain";

/**
 * schema.org JSON-LD for every page. One linked graph per page:
 *   Organization + WebSite (root layout) ← WebPage ← BreadcrumbList, plus Article / FAQPage / WebApplication
 *   where the page has one. Nodes carry stable `@id`s so search engines can join them across pages.
 * Only describe what the page visibly shows. Never add ratings, reviews or authors that do not exist,
 * and never mark up the people listed in the representative directory.
 */
export type JsonLd = Readonly<Record<string, unknown>>;

interface Crumb {
  readonly name: string;
  readonly path: string;
}

export type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

const CONTEXT = "https://schema.org";
const LOGO_PATH = "/logo.png";
export const LOGO_SIZE = 512;

/** Absolute URL on the canonical origin. The home page is the bare origin, matching its canonical tag. */
export const absoluteUrl = (path: string) => (path === "/" ? SITE.url : `${SITE.url}${path}`);

const ORGANIZATION_ID = `${SITE.url}/#organization`;
const WEBSITE_ID = `${SITE.url}/#website`;
const webPageId = (path: string) => `${absoluteUrl(path)}#webpage`;
const breadcrumbId = (path: string) => `${absoluteUrl(path)}#breadcrumb`;

/** Inline name and URL as well as the `@id`, so the reference is useful even where graphs are not joined. */
const organizationRef = { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE.name, url: SITE.url } as const;

const graph = (...nodes: readonly JsonLd[]): JsonLd => ({ "@context": CONTEXT, "@graph": nodes });

const citations = (sources: readonly Source[]) => sources.map((source) => ({ "@type": "CreativeWork", name: source.title, url: source.url }));

/** Organization and WebSite, rendered once in the root layout. WebSite drives the site name shown in Google results. */
export function siteJsonLd(): JsonLd {
  const editorialPolicy = absoluteUrl("/editorial-policy");
  return graph(
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE.name,
      alternateName: SITE.alternateName,
      url: SITE.url,
      logo: { "@type": "ImageObject", url: absoluteUrl(LOGO_PATH), width: LOGO_SIZE, height: LOGO_SIZE, caption: SITE.name },
      email: SITE.email,
      description: `${SITE.tagline} ${SITE.independence}`,
      publishingPrinciples: editorialPolicy,
      correctionsPolicy: editorialPolicy,
      contactPoint: { "@type": "ContactPoint", contactType: "editorial", email: SITE.email, url: absoluteUrl("/contact") },
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE.url,
      name: SITE.name,
      alternateName: SITE.alternateName,
      description: SITE.tagline,
      inLanguage: SITE.language,
      publisher: { "@id": ORGANIZATION_ID },
    },
  );
}

function breadcrumbNode(path: string, crumbs: readonly Crumb[]): JsonLd {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(path),
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

interface WebPageInput {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly type?: PageType;
  /** Trail after "Home", ending with this page. Empty for the home page. */
  readonly crumbs: readonly Crumb[];
  /** ISO date or date-time the page's facts last changed. Leave out when unknown rather than guess. */
  readonly dateModified?: string;
  readonly sources?: readonly Source[];
  readonly mainEntityId?: string;
  readonly extra?: Readonly<Record<string, unknown>>;
}

function webPageNode({ path, title, description, type = "WebPage", crumbs, dateModified, sources, mainEntityId, extra }: WebPageInput): JsonLd {
  return {
    "@type": type,
    "@id": webPageId(path),
    url: absoluteUrl(path),
    name: title,
    description,
    inLanguage: SITE.language,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: organizationRef,
    ...(crumbs.length ? { breadcrumb: { "@id": breadcrumbId(path) } } : {}),
    ...(dateModified ? { dateModified } : {}),
    ...(sources?.length ? { citation: citations(sources) } : {}),
    ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : {}),
    ...extra,
  };
}

/** WebPage + BreadcrumbList for any page without a more specific builder. */
export function webPageJsonLd(input: WebPageInput & { readonly nodes?: readonly JsonLd[] }): JsonLd {
  const { nodes = [], ...page } = input;
  return graph(webPageNode(page), ...(page.crumbs.length ? [breadcrumbNode(page.path, page.crumbs)] : []), ...nodes);
}

/** A list page (benefit hubs, guides): CollectionPage whose main entity is the ordered list of pages it links to. */
export function collectionJsonLd(input: Omit<WebPageInput, "type" | "mainEntityId"> & { readonly items: readonly Crumb[] }): JsonLd {
  const { items, ...page } = input;
  const listId = `${absoluteUrl(page.path)}#list`;
  return webPageJsonLd({
    ...page,
    type: "CollectionPage",
    mainEntityId: listId,
    nodes: [
      {
        "@type": "ItemList",
        "@id": listId,
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: absoluteUrl(item.path) })),
      },
    ],
  });
}

export function documentJsonLd(document: DocumentPage): JsonLd {
  const path = `/${document.slug}`;
  return webPageJsonLd({
    path,
    title: document.title,
    description: document.summary,
    type: document.slug === "about" ? "AboutPage" : "WebPage",
    crumbs: [{ name: document.title, path }],
    dateModified: document.updatedOn,
  });
}

/**
 * Benefit hub or guide: WebPage (with reviewer once signed off) → Article → FAQPage, plus breadcrumbs.
 * `reviewedBy`/`lastReviewed` are WebPage properties in schema.org, so they sit on the page node, not the Article.
 */
export function guideJsonLd(guide: Guide): JsonLd {
  const path = guidePath(guide);
  const url = absoluteUrl(path);
  const articleId = `${url}#article`;
  const section = guide.kind === "benefit" ? { name: "Benefits", path: "/benefits" } : { name: "Guides", path: "/guides" };
  const reviewer = guide.status === "reviewed" ? getReviewer(guide.reviewerSlug) : undefined;
  // The page's own card URL carries a build hash, so the Article uses its reviewed photo, else the site card.
  const photo = guide.image ? IMAGES[guide.image] : null;
  const image = photo?.src
    ? { "@type": "ImageObject", url: absoluteUrl(photo.src), width: photo.width, height: photo.height, caption: photo.alt }
    : { "@type": "ImageObject", url: absoluteUrl(SHARE_IMAGE.url), width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };

  return webPageJsonLd({
    path,
    title: guide.title,
    description: guide.summary,
    crumbs: [section, { name: guide.title, path }],
    dateModified: guide.updatedOn,
    mainEntityId: articleId,
    extra: reviewer && guide.reviewedOn ? { reviewedBy: { "@type": "Person", name: reviewer.name, description: reviewer.credentials }, lastReviewed: guide.reviewedOn } : {},
    nodes: [
      {
        "@type": "Article",
        "@id": articleId,
        headline: guide.title,
        description: guide.summary,
        image: [image],
        datePublished: guide.publishedOn,
        dateModified: guide.updatedOn,
        author: organizationRef,
        publisher: organizationRef,
        mainEntityOfPage: { "@id": webPageId(path) },
        articleSection: section.name,
        inLanguage: SITE.language,
        isAccessibleForFree: true,
        citation: citations(guide.sources),
      },
      ...(guide.faqs.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              isPartOf: { "@id": webPageId(path) },
              mainEntity: guide.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
            },
          ]
        : []),
    ],
  });
}

export const CALCULATOR_PATH = "/tools/va-disability-calculator";

/** The calculator page: WebPage whose main entity is a free WebApplication. No ratings or reviews: we have none. */
export function calculatorJsonLd({ title, description, ratesRetrievedOn }: { readonly title: string; readonly description: string; readonly ratesRetrievedOn: string }): JsonLd {
  const appId = `${absoluteUrl(CALCULATOR_PATH)}#app`;
  return webPageJsonLd({
    path: CALCULATOR_PATH,
    title,
    description,
    crumbs: [{ name: "VA disability calculator", path: CALCULATOR_PATH }],
    dateModified: ratesRetrievedOn,
    mainEntityId: appId,
    nodes: [
      {
        "@type": "WebApplication",
        "@id": appId,
        name: "VA disability rating and payment calculator",
        url: absoluteUrl(CALCULATOR_PATH),
        description,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        publisher: organizationRef,
      },
    ],
  });
}

/** Serialises JSON-LD for a <script> tag, escaping `<` so content cannot close the tag. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
