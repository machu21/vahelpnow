import { SITE, VA_CONTACT } from "@/content/site";
import type { DocumentPage } from "@/types/domain";

/**
 * Trust and legal pages. Privacy and terms are DRAFTS for counsel review before launch,
 * including the operating entity name and governing law.
 */
export const DOCUMENTS = {
  about: {
    slug: "about",
    title: `About ${SITE.name}`,
    summary: "Who runs this site, how it is paid for, and what it is not.",
    updatedOn: "2026-11-26",
    sections: [
      {
        heading: "What we do",
        paragraphs: [
          `${SITE.name} explains VA benefits in plain English: disability compensation, health care, education, home loans, claims and appeals. Every guide links to the VA.gov page or regulation it is based on.`,
        ],
      },
      {
        heading: "What we are not",
        paragraphs: [
          `${SITE.name} is an independent website. We are not part of, endorsed by, or affiliated with the U.S. Department of Veterans Affairs or any government agency. We can't see your VA records, change your claim, or speak to VA for you.`,
          "We don't file claims, we don't charge for help, and we don't sell services. If you need someone to work on your claim, use a free accredited Veterans Service Organization representative.",
        ],
      },
      {
        heading: "How we are funded",
        paragraphs: [
          "The site is free to read and is paid for by advertising. Advertisers do not choose, review or influence what we write. We block ads from businesses that charge veterans to prepare claims.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`Questions or corrections: ${SITE.email}. For your own claim, contact VA at ${VA_CONTACT.phone} or VA.gov.`],
      },
    ],
  },
  editorialPolicy: {
    slug: "editorial-policy",
    title: "Editorial policy",
    summary: "How we research, review and correct what we publish.",
    updatedOn: "2026-12-01",
    sections: [
      {
        heading: "Sources",
        paragraphs: [
          "We base guides on primary sources: VA.gov, the Code of Federal Regulations and VA's own publications. Each page lists the sources it relies on. Payment figures are copied from VA's published tables, with the effective date and a link.",
        ],
      },
      {
        heading: "Review",
        paragraphs: [
          "Before a guide is marked reviewed, a veteran or VA-accredited representative checks it against its sources. Reviewed pages show the reviewer's name and the review date. Pages that have not been reviewed say so at the top and are not shown in search results.",
        ],
      },
      {
        heading: "Updates",
        paragraphs: [
          "VA payment rates change each December. We update rate tables when VA publishes new figures and recheck guides at least once a year, or sooner when rules change.",
        ],
      },
      {
        heading: "Corrections",
        paragraphs: [`If you spot an error, email ${SITE.email} with the page and what is wrong. We aim to fix confirmed errors within 5 business days and note the change on the page.`],
      },
      {
        heading: "Images",
        paragraphs: [
          "The photographs on this site are generated with AI to illustrate everyday situations. The people in them are not real veterans, VA staff or representatives. We don't use real people's photos, military insignia or VA logos.",
        ],
      },
      {
        heading: "Not advice",
        paragraphs: ["Our guides are general information, not legal, financial or medical advice. Your situation may differ; an accredited representative or VA can tell you what applies to you."],
      },
    ],
  },
  advertisingDisclosure: {
    slug: "advertising-disclosure",
    title: "Advertising disclosure",
    summary: "How ads pay for this site, which ads we block, and why nobody can pay to appear in our guides.",
    updatedOn: "2026-11-26",
    sections: [
      {
        heading: "Ads pay for the site",
        paragraphs: [
          "We show ads from Google and, later, other ad networks. Ads are labelled \"Advertisement\" and are kept separate from guide content and away from our calculator.",
        ],
      },
      {
        heading: "What we block",
        paragraphs: [
          "We block ad categories that target veterans with paid claim preparation or similar services, as far as our ad network's controls allow. If you see an ad that seems misleading, email us the page and a description and we will investigate.",
        ],
      },
      {
        heading: "No paid placement",
        paragraphs: ["Nobody pays to appear in our guides, and we don't earn commission on any service we link to."],
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy policy",
    summary: "What we collect, why, and the choices you have. Draft for legal review.",
    updatedOn: "2026-11-28",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "We don't ask you to create an account. We collect usage data (pages viewed, approximate location from your IP address, device and browser type) through Google Analytics, and our advertising partners collect similar data to show and measure ads.",
          "The disability calculator runs in your browser. The ratings and household details you enter are not sent to us.",
        ],
      },
      {
        heading: "Advertising and cookies",
        paragraphs: [
          "Google and its partners use cookies and similar technologies to show ads, including ads based on your visits to this and other sites, and to measure them. Where the law requires it (for example in the EEA, UK and Switzerland, and in U.S. states with opt-out rights) we ask for your choices through Google's consent tool. You can change them any time with the \"Privacy choices\" link in the footer.",
          "You can also manage personalized ads at Google's Ad Settings page and opt out of many ad networks at optout.aboutads.info.",
        ],
      },
      {
        heading: "The site assistant",
        paragraphs: [
          "When you use the assistant, your messages are sent to Google's Gemini API to generate a reply. We do not store chat transcripts. To prevent abuse we keep short-lived counters keyed to a one-way hash of your IP address. Don't share personal, medical or financial details in the chat.",
        ],
      },
      {
        heading: "Accredited representative directory",
        paragraphs: [
          "The directory shows names, cities, ZIP codes and phone numbers that VA publishes in its lists of accredited representatives, attorneys and claims agents. We copy those lists after VA updates them and show only what VA publishes. Searches in the directory run in your browser and are not sent to us.",
          `If you are listed and want your entry hidden on this site, email ${SITE.email}. To correct the listing itself, contact VA's Office of General Counsel, which keeps the list.`,
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [`Depending on where you live you may have rights to access, delete or opt out of the sale or sharing of personal data. Email ${SITE.email} and we will respond within 30 days.`],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of use",
    summary: "The rules for using this website. Draft for legal review.",
    updatedOn: "2026-11-26",
    sections: [
      {
        heading: "Information, not advice",
        paragraphs: [
          "Content on this site is general information about VA benefits. It is not legal, financial or medical advice and does not create any professional relationship. Calculator results are estimates; VA decides your rating and payment.",
        ],
      },
      {
        heading: "Independence",
        paragraphs: [`${SITE.name} is not affiliated with the U.S. Department of Veterans Affairs. Official decisions, forms and payments come only from VA.`],
      },
      {
        heading: "Acceptable use",
        paragraphs: ["Do not scrape the site at a rate that degrades it, misuse the assistant, or attempt to access systems you are not authorised to use."],
      },
      {
        heading: "Liability",
        paragraphs: ["The site is provided as is. To the extent the law allows, we are not liable for decisions made in reliance on its content."],
      },
    ],
  },
} as const satisfies Record<string, DocumentPage>;
