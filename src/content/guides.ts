import type { Guide, Source } from "@/types/domain";

/**
 * Benefit hubs and how-to guides. Every factual claim must be supported by a listed source.
 * All entries start as drafts: they render with a "draft" notice, are excluded from the sitemap
 * and search indexing, and are not used by the assistant until a reviewer signs them off.
 */
export const SOURCES = {
  disability: { title: "VA disability compensation", url: "https://www.va.gov/disability/" },
  howToFile: { title: "How to file a VA disability claim", url: "https://www.va.gov/disability/how-to-file-claim/" },
  intentToFile: { title: "Your intent to file a VA claim", url: "https://www.va.gov/resources/your-intent-to-file-a-va-claim/" },
  claimExam: { title: "VA claim exam (C&P exam)", url: "https://www.va.gov/disability/va-claim-exam/" },
  decisionReviews: { title: "VA decision reviews and appeals", url: "https://www.va.gov/decision-reviews/" },
  accredited: { title: "Get help from a VA accredited representative or VSO", url: "https://www.va.gov/get-help-from-accredited-representative/" },
  ratings: { title: "About disability ratings", url: "https://www.va.gov/disability/about-disability-ratings/" },
  rates: { title: "Current Veterans disability compensation rates", url: "https://www.va.gov/disability/compensation-rates/veteran-rates/" },
  healthEligibility: { title: "Eligibility for VA health care", url: "https://www.va.gov/health-care/eligibility/" },
  pact: { title: "The PACT Act and your VA benefits", url: "https://www.va.gov/resources/the-pact-act-and-your-va-benefits/" },
  giBill: { title: "About GI Bill benefits", url: "https://www.va.gov/education/about-gi-bill-benefits/" },
  homeLoans: { title: "VA-backed Veterans home loans", url: "https://www.va.gov/housing-assistance/home-loans/" },
} as const satisfies Record<string, Source>;
const S = SOURCES;

const DRAFT = { status: "draft", reviewerSlug: null, reviewedOn: null, publishedOn: "2026-11-26", updatedOn: "2026-11-26" } as const;

export const GUIDES: readonly Guide[] = [
  {
    slug: "disability-compensation",
    kind: "benefit",
    title: "VA disability compensation, explained",
    summary: "What disability compensation is, how VA rates a condition, and how ratings turn into a monthly payment.",
    category: "disability",
    image: "hubDisability",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Disability compensation is a monthly payment VA makes to veterans for conditions VA connects to their military service. VA gives each service-connected condition a rating, and the ratings are combined into one overall rating that sets the payment.",
          "Payment amounts change each year. The rates VA publishes today took effect on December 1, 2026, and are listed on our rates page with a link to the VA table they come from.",
        ],
      },
      {
        heading: "How ratings combine",
        paragraphs: [
          "VA does not add ratings together. It uses what it calls the whole person method: ratings are put in order from highest to lowest, and each one applies only to the part of you not already rated. For example, VA's own explanation shows 50% and 30% combining to 65, which rounds to a 70% combined rating.",
          "Our disability calculator follows the same steps and shows the working.",
        ],
      },
      {
        heading: "How dependents change the payment",
        paragraphs: [
          "At a combined rating of 30% or higher, VA pays more if you have a dependent spouse, children or dependent parents. At 10% and 20%, the amount is the same with or without dependents.",
        ],
      },
      {
        heading: "Getting started",
        paragraphs: ["You can file a claim yourself or with free help from an accredited Veterans Service Organization representative."],
        bullets: ["Read our guide to filing a claim", "Consider an intent to file to protect your start date", "Prepare for your VA claim exam"],
      },
    ],
    faqs: [
      {
        question: "Do I need to pay someone to file my claim?",
        answer: "No. Accredited Veterans Service Organization representatives help with VA claims for free. VA says accredited attorneys and claims agents can charge fees.",
      },
      {
        question: "Why is my combined rating lower than my ratings added up?",
        answer: "VA combines ratings with the whole person method instead of adding them. Each rating applies only to the part of you not already rated, then the result is rounded to the nearest 10.",
      },
    ],
    sources: [S.disability, S.ratings, S.rates, S.accredited],
    related: ["how-to-file-a-va-disability-claim", "intent-to-file", "va-claim-exam"],
    ...DRAFT,
  },
  {
    slug: "health-care",
    kind: "benefit",
    title: "VA health care: who can get it",
    summary: "The basic service and discharge requirements, how the PACT Act widened eligibility, and where to apply.",
    category: "health-care",
    image: "hubHealth",
    sections: [
      {
        heading: "Basic eligibility",
        paragraphs: [
          "VA health care eligibility starts with your service history and discharge status. VA's eligibility page lists the service requirements and the situations where enhanced eligibility applies.",
          "Because the rules depend on when and where you served, check VA's eligibility page or call VA before assuming you don't qualify.",
        ],
      },
      {
        heading: "The PACT Act",
        paragraphs: [
          "The PACT Act expanded VA health care and benefits for veterans exposed to burn pits, Agent Orange and other toxic substances. It also added toxic exposure screenings at VA health facilities.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I get VA health care if I don't have a disability rating?",
        answer: "Possibly. Eligibility depends on service history and discharge status, not only on a rating. VA's eligibility page explains the requirements.",
      },
    ],
    sources: [S.healthEligibility, S.pact],
    related: ["disability-compensation"],
    ...DRAFT,
  },
  {
    slug: "gi-bill",
    kind: "benefit",
    title: "GI Bill education benefits",
    summary: "The main GI Bill programs, who they are for, and where to compare them.",
    category: "education",
    image: "hubEducation",
    sections: [
      {
        heading: "The programs",
        paragraphs: [
          "VA runs several GI Bill programs, including the Post-9/11 GI Bill, the Montgomery GI Bill Active Duty and the Montgomery GI Bill Selected Reserve. Which one you can use, and how much it pays, depends on your service.",
          "VA's GI Bill overview compares the programs and links to each one's eligibility rules.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which GI Bill should I use?",
        answer: "It depends on your service and your school plans. Start with VA's GI Bill overview, which compares the programs side by side.",
      },
    ],
    sources: [S.giBill],
    related: [],
    ...DRAFT,
  },
  {
    slug: "home-loans",
    kind: "benefit",
    title: "VA home loans",
    summary: "How VA-backed and VA direct home loans work, and what a Certificate of Eligibility is.",
    category: "housing",
    image: "hubHousing",
    sections: [
      {
        heading: "How it works",
        paragraphs: [
          "VA guarantees part of home loans made by private lenders, and in some cases lends directly. VA says nearly 90% of VA-backed loans are made with no down payment.",
          "To use the benefit you need a Certificate of Eligibility (COE), which confirms to the lender that you qualify.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do VA home loans require a down payment?",
        answer: "Often not. VA says nearly 90% of VA-backed loans are made with no down payment. Your lender sets the final terms.",
      },
    ],
    sources: [S.homeLoans],
    related: [],
    ...DRAFT,
  },
  {
    slug: "how-to-file-a-va-disability-claim",
    kind: "guide",
    title: "How to file a VA disability claim",
    summary: "The ways to file, the evidence to gather first, and how to get free help with the forms.",
    category: "claims",
    sections: [
      {
        heading: "Ways to file",
        paragraphs: ["VA accepts disability claims online, by mail, in person, by fax, or through an accredited representative who files with you."],
      },
      {
        heading: "Gather evidence first",
        paragraphs: [
          "Strong claims connect a current condition to an event, injury or exposure during service. VA's filing page lists the records it asks for, such as medical records and supporting statements.",
        ],
      },
      {
        heading: "Protect your start date",
        paragraphs: ["If you need time to gather evidence, submit an intent to file first. It can set an earlier start date for your benefits if your claim is approved."],
      },
      {
        heading: "Free help",
        paragraphs: [
          "Accredited Veterans Service Organization representatives help with claims for free. You can find one through VA's accredited representative tool.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can someone file the claim for me?",
        answer: "Yes. You can appoint an accredited representative. VSO representatives help for free.",
      },
    ],
    sources: [S.howToFile, S.intentToFile, S.accredited],
    related: ["intent-to-file", "va-claim-exam", "disability-compensation"],
    ...DRAFT,
  },
  {
    slug: "intent-to-file",
    kind: "guide",
    title: "Intent to file: protect your start date",
    summary: "What an intent to file does, how long it gives you, and when to use one.",
    category: "claims",
    sections: [
      {
        heading: "What it does",
        paragraphs: [
          "An intent to file tells VA you plan to file a claim. It can set a potential start date for disability compensation, pension or survivor (DIC) benefits, which matters because approved benefits may be paid back to that date.",
        ],
      },
      {
        heading: "How long you have",
        paragraphs: ["VA says that after you notify it of your intent to file, you have 1 year to complete and file your claim."],
      },
    ],
    faqs: [
      {
        question: "How long does an intent to file last?",
        answer: "VA gives you 1 year from when you notify it to complete and file your claim.",
      },
    ],
    sources: [S.intentToFile],
    related: ["how-to-file-a-va-disability-claim"],
    ...DRAFT,
  },
  {
    slug: "va-claim-exam",
    kind: "guide",
    title: "Your VA claim exam (C&P exam)",
    summary: "Why VA schedules an exam, what happens if you miss it, and how to reschedule.",
    category: "claims",
    sections: [
      {
        heading: "Why the exam matters",
        paragraphs: ["VA may ask you to attend a claim exam, also called a compensation and pension (C&P) exam, to gather medical evidence for your claim."],
      },
      {
        heading: "If you can't attend",
        paragraphs: [
          "VA says missing your exam will delay your claim, and it may decide your claim on the evidence it already has. If something serious stops you attending, such as a death in the immediate family or a hospital stay, VA may accept that as good cause and reschedule.",
          "If you need to reschedule, contact VA or the exam provider as early as possible. VA asks for at least 48 hours' notice.",
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if I miss my C&P exam?",
        answer: "VA says your claim will be delayed and it may decide the claim on existing evidence. Contact VA as soon as you can to explain and reschedule.",
      },
    ],
    sources: [S.claimExam],
    related: ["how-to-file-a-va-disability-claim"],
    ...DRAFT,
  },
  {
    slug: "decision-reviews",
    kind: "guide",
    title: "Disagree with a VA decision? Your review options",
    summary: "Supplemental Claim, Higher-Level Review and Board Appeal: what each one is for.",
    category: "appeals",
    sections: [
      {
        heading: "The options",
        paragraphs: ["If you disagree with a VA decision, VA offers three main ways to ask for a review. Each suits a different situation."],
        bullets: [
          "Supplemental Claim: when you have new and relevant evidence",
          "Higher-Level Review: a senior reviewer looks at the same evidence; you can't add new evidence",
          "Board Appeal: a Veterans Law Judge at the Board of Veterans' Appeals reviews your case",
        ],
      },
      {
        heading: "Deadlines",
        paragraphs: [
          "Each option has its own deadline, counted from the date on your decision letter. Check your letter and VA's decision reviews page before you choose, and get free accredited help if you are unsure which option fits.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I add new evidence to a Higher-Level Review?",
        answer: "No. VA says you can't submit new evidence with a Higher-Level Review. A Supplemental Claim is the option for new and relevant evidence.",
      },
    ],
    sources: [S.decisionReviews, S.accredited],
    related: ["disability-compensation"],
    ...DRAFT,
  },
];

export const getGuide = (slug: string, kind?: Guide["kind"]) => GUIDES.find((guide) => guide.slug === slug && (!kind || guide.kind === kind));
export const publishedGuides = () => GUIDES.filter((guide) => guide.status === "reviewed");
