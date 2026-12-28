import type { Guide, Source } from "@/types/domain";
import { getGuide, SOURCES } from "./guides";
import { CRISIS_LINE, VA_CONTACT } from "./site";

/**
 * Homepage summaries. Each item restates one of our sourced guides in fewer words and cites the same
 * VA.gov page. It may never say more than that guide and its source do, so change them together.
 */

function guide(slug: string): Guide {
  const found = getGuide(slug);
  if (!found) throw new Error(`Homepage content points to a missing guide: ${slug}`);
  return found;
}

export interface ClaimStep {
  readonly title: string;
  readonly body: string;
  readonly guide: Guide;
  readonly source: Source;
}

export const CLAIM_STEPS: readonly ClaimStep[] = [
  {
    title: "Gather your evidence",
    body: "Strong claims connect a current condition to an event, injury or exposure during service. VA's filing page lists the records it asks for, such as medical records and supporting statements.",
    guide: guide("how-to-file-a-va-disability-claim"),
    source: SOURCES.howToFile,
  },
  {
    title: "Send an intent to file if you need time",
    body: "An intent to file can set an earlier start date for your benefits. VA says that after you notify it, you have 1 year to complete and file your claim.",
    guide: guide("intent-to-file"),
    source: SOURCES.intentToFile,
  },
  {
    title: "File your claim",
    body: "VA accepts disability claims online, by mail, in person, by fax, or through an accredited representative who files with you. VSO representatives help for free.",
    guide: guide("how-to-file-a-va-disability-claim"),
    source: SOURCES.howToFile,
  },
  {
    title: "Go to your claim exam",
    body: "VA may ask you to attend a compensation and pension (C&P) exam. VA says missing it will delay your claim. If you need to reschedule, VA asks for at least 48 hours' notice.",
    guide: guide("va-claim-exam"),
    source: SOURCES.claimExam,
  },
  {
    title: "Read your decision, and ask for a review if you disagree",
    body: "VA offers three ways to ask for a review: a Supplemental Claim, a Higher-Level Review or a Board Appeal. Each has its own deadline, counted from the date on your decision letter.",
    guide: guide("decision-reviews"),
    source: SOURCES.decisionReviews,
  },
];

export interface KeyNumber {
  readonly figure: string;
  readonly label: string;
  /** tel: link when the figure is a number to call. */
  readonly tel?: string;
  readonly source?: Source;
}

export const KEY_NUMBERS: readonly KeyNumber[] = [
  {
    figure: "988, press 1",
    label: `${CRISIS_LINE.name}: free, confidential, 24/7. You don't need to be enrolled in VA benefits.`,
    tel: CRISIS_LINE.callHref,
  },
  { figure: VA_CONTACT.phone, label: "Call VA to file, check a claim or ask about your benefits.", tel: VA_CONTACT.phoneHref },
  { figure: "1 year", label: "to complete and file your claim after you notify VA of your intent to file.", source: SOURCES.intentToFile },
  { figure: "48 hours", label: "the notice VA asks for if you need to reschedule a claim exam.", source: SOURCES.claimExam },
];

/** One fact per benefit hub, shown on its card. Each comes from that hub's text. */
export const HUB_FACTS: Readonly<Record<string, string>> = {
  "disability-compensation": "VA combines ratings with the whole person method, then rounds to the nearest 10.",
  "health-care": "The PACT Act expanded care for veterans exposed to burn pits, Agent Orange and other toxic substances.",
  "gi-bill": "Programs include the Post-9/11 GI Bill and the Montgomery GI Bill Active Duty and Selected Reserve.",
  "home-loans": "VA says that in most cases VA-backed home loans don't require a down payment.",
  pension: "For wartime veterans with limited income. The disability doesn't have to be connected to service.",
};

const FAQ_PICKS = [
  ["disability-compensation", "Do I need to pay someone to file my claim?"],
  ["disability-compensation", "Why is my combined rating lower than my ratings added up?"],
  ["intent-to-file", "How long does an intent to file last?"],
  ["va-claim-exam", "What happens if I miss my C&P exam?"],
  ["decision-reviews", "Can I add new evidence to a Higher-Level Review?"],
  ["health-care", "Can I get VA health care if I don't have a disability rating?"],
  ["home-loans", "Do VA home loans require a down payment?"],
] as const;

export interface HomeFaq {
  readonly question: string;
  readonly answer: string;
  readonly guide: Guide;
}

/** Questions answered on the homepage, taken word for word from the guides' FAQs. */
export const HOME_FAQS: readonly HomeFaq[] = FAQ_PICKS.map(([slug, question]) => {
  const source = guide(slug);
  const faq = source.faqs.find((item) => item.question === question);
  if (!faq) throw new Error(`Homepage FAQ not found in ${slug}: ${question}`);
  return { ...faq, guide: source };
});
