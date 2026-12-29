import type { Source } from "@/types/domain";

/**
 * VA.gov pages the guides are based on, all read on 2026-12-27. The guides may only state what these pages say.
 * When VA moves a page, update the URL here (a redirect means the canonical address changed).
 */
export const SOURCES = {
  // Disability compensation and claims
  disability: { title: "VA disability compensation", url: "https://www.va.gov/disability/" },
  eligibility: { title: "Eligibility for VA disability benefits", url: "https://www.va.gov/disability/eligibility/" },
  ratings: { title: "About disability ratings", url: "https://www.va.gov/disability/about-disability-ratings/" },
  afterRating: { title: "What to expect after you get a disability rating", url: "https://www.va.gov/disability/about-disability-ratings/after-you-get-a-rating/" },
  dependents: { title: "Manage dependents for disability, pension, or D.I.C. benefits", url: "https://www.va.gov/manage-dependents/" },
  rates: { title: "Current Veterans disability compensation rates", url: "https://www.va.gov/disability/compensation-rates/veteran-rates/" },
  howToFile: { title: "How to file a VA disability claim", url: "https://www.va.gov/disability/how-to-file-claim/" },
  claimTypes: { title: "Types of disability claims and when to file", url: "https://www.va.gov/disability/how-to-file-claim/when-to-file/" },
  preDischarge: { title: "Pre-discharge claim", url: "https://www.va.gov/disability/how-to-file-claim/when-to-file/pre-discharge-claim/" },
  evidence: { title: "Evidence needed for your disability claim", url: "https://www.va.gov/disability/how-to-file-claim/evidence-needed/" },
  fullyDeveloped: { title: "Fully Developed Claims program", url: "https://www.va.gov/disability/how-to-file-claim/evidence-needed/fully-developed-claims/" },
  standardClaim: { title: "Standard disability claims", url: "https://www.va.gov/disability/how-to-file-claim/evidence-needed/standard-claims/" },
  afterFiling: { title: "The VA claim process after you file your claim", url: "https://www.va.gov/disability/after-you-file-claim/" },
  effectiveDates: { title: "Disability compensation effective dates", url: "https://www.va.gov/disability/effective-date/" },
  intentToFile: { title: "Your intent to file a VA claim", url: "https://www.va.gov/resources/your-intent-to-file-a-va-claim/" },
  claimExam: { title: "VA claim exam (C&P exam)", url: "https://www.va.gov/resources/va-claim-exam/" },
  unemployability: { title: "Individual Unemployability if you can't work", url: "https://www.va.gov/disability/eligibility/special-claims/unemployability/" },
  firstYear: { title: "Disabilities that appear within 1 year after discharge", url: "https://www.va.gov/disability/eligibility/illnesses-within-one-year-of-discharge/" },
  accredited: { title: "Get help from a VA accredited representative or VSO", url: "https://www.va.gov/get-help-from-accredited-representative/" },
  accreditedFaq: { title: "VA accredited representative FAQs", url: "https://www.va.gov/resources/va-accredited-representative-faqs/" },

  // VA's regulations, where VA.gov's pages leave something out
  bilateral: { title: "38 CFR 4.26: bilateral factor", url: "https://www.ecfr.gov/current/title-38/section-4.26" },
  secondaryRule: { title: "38 CFR 3.310: secondary conditions and aggravation", url: "https://www.ecfr.gov/current/title-38/section-3.310" },
  intentRule: { title: "38 CFR 3.155: how to file a claim", url: "https://www.ecfr.gov/current/title-38/section-3.155" },
  dateRule: { title: "38 CFR 3.400: effective dates", url: "https://www.ecfr.gov/current/title-38/section-3.400" },
  reexams: { title: "38 CFR 3.327: reexaminations", url: "https://www.ecfr.gov/current/title-38/section-3.327" },
  stableRatings: { title: "38 CFR 3.344: stabilization of disability evaluations", url: "https://www.ecfr.gov/current/title-38/section-3.344" },
  keptRatings: { title: "38 CFR 3.951: preservation of disability ratings", url: "https://www.ecfr.gov/current/title-38/section-3.951" },

  // Toxic exposure
  lejeune: { title: "Camp Lejeune water contamination health issues", url: "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/camp-lejeune-water-contamination/" },
  gulfWar: { title: "Gulf War illnesses linked to Southwest Asia service", url: "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/gulf-war-illness-southwest-asia/" },
  pact: { title: "The PACT Act and your VA benefits", url: "https://www.va.gov/resources/the-pact-act-and-your-va-benefits/" },
  burnPits: { title: "Exposure to burn pits and other specific environmental hazards", url: "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/specific-environmental-hazards/" },
  agentOrange: { title: "Agent Orange exposure and disability compensation", url: "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/agent-orange/" },

  // Decision reviews
  clearError: { title: "38 CFR 3.105: revision of decisions", url: "https://www.ecfr.gov/current/title-38/section-3.105" },
  reviewRules: { title: "38 CFR 3.2500: review of decisions", url: "https://www.ecfr.gov/current/title-38/section-3.2500" },
  decisionReviews: { title: "VA decision reviews and appeals", url: "https://www.va.gov/decision-reviews/" },
  choosingReview: { title: "Choosing a decision review option", url: "https://www.va.gov/resources/choosing-a-decision-review-option/" },
  reviewFaq: { title: "Decision reviews FAQs", url: "https://www.va.gov/resources/decision-reviews-faqs/" },
  afterReviewRequest: { title: "After you request a decision review", url: "https://www.va.gov/decision-reviews/after-you-request-review/" },
  supplemental: { title: "Supplemental Claims", url: "https://www.va.gov/decision-reviews/supplemental-claim/" },
  higherLevel: { title: "Higher-Level Reviews", url: "https://www.va.gov/decision-reviews/higher-level-review/" },
  boardAppeal: { title: "Board Appeals", url: "https://www.va.gov/decision-reviews/board-appeal/" },
  boardHearing: { title: "Board hearings with a Veterans Law Judge", url: "https://www.va.gov/decision-reviews/board-appeal/veterans-law-judge-hearing/" },
  afterBoard: { title: "After a Board Appeal decision", url: "https://www.va.gov/decision-reviews/board-appeal/after-board-appeal-decision/" },

  // Health care
  healthEligibility: { title: "Eligibility for VA health care", url: "https://www.va.gov/health-care/eligibility/" },
  healthPriority: { title: "VA priority groups", url: "https://www.va.gov/health-care/eligibility/priority-groups/" },
  healthApply: { title: "How to apply for VA health care", url: "https://www.va.gov/health-care/how-to-apply/" },
  healthAfterApplying: { title: "After you apply for health care benefits", url: "https://www.va.gov/health-care/after-you-apply/" },
  healthCopays: { title: "Current VA health care copay rates", url: "https://www.va.gov/health-care/copay-rates/" },
  healthBenefits: { title: "About Veteran health benefits", url: "https://www.va.gov/health-care/about-va-health-benefits/" },

  // Education
  giBill: { title: "About GI Bill benefits", url: "https://www.va.gov/education/about-gi-bill-benefits/" },
  giBillCompare: { title: "Compare VA education benefits", url: "https://www.va.gov/resources/compare-va-education-benefits/" },
  post911: { title: "Post-9/11 GI Bill (Chapter 33)", url: "https://www.va.gov/education/about-gi-bill-benefits/post-9-11/" },
  schoolMath: { title: "VA math for school certifying officials", url: "https://benefits.va.gov/GIBILL/SCO/new-sco/va-math.asp" },
  post911Rates: { title: "Post-9/11 GI Bill rates", url: "https://www.va.gov/education/benefit-rates/post-9-11-gi-bill-rates/" },
  montgomeryActive: { title: "Montgomery GI Bill Active Duty (MGIB-AD)", url: "https://www.va.gov/education/about-gi-bill-benefits/montgomery-active-duty/" },
  montgomeryReserve: { title: "Montgomery GI Bill Selected Reserve (MGIB-SR)", url: "https://www.va.gov/education/about-gi-bill-benefits/montgomery-selected-reserve/" },
  giBillTransfer: { title: "Transfer your Post-9/11 GI Bill benefits", url: "https://www.va.gov/education/transfer-post-9-11-gi-bill-benefits/" },
  giBillApply: { title: "How to apply for the GI Bill and related benefits", url: "https://www.va.gov/education/how-to-apply/" },

  // Home loans
  homeLoans: { title: "Home loans for Veterans", url: "https://www.va.gov/housing-assistance/home-loans/" },
  homeLoanTypes: { title: "VA home loan types", url: "https://www.va.gov/housing-assistance/home-loans/loan-types/" },
  homeLoanPurchase: { title: "VA-backed purchase loan", url: "https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/" },
  homeLoanEligibility: { title: "Eligibility for VA home loan programs", url: "https://www.va.gov/housing-assistance/home-loans/eligibility/" },
  homeLoanCoe: { title: "How to request a Certificate of Eligibility", url: "https://www.va.gov/housing-assistance/home-loans/how-to-request-coe/" },
  homeLoanFees: { title: "VA funding fee and loan closing costs", url: "https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/" },
  homeLoanLimits: { title: "VA home loan entitlement and limits", url: "https://www.va.gov/housing-assistance/home-loans/loan-limits/" },
  homeLoanBuying: { title: "Buying a home with a VA-backed loan", url: "https://www.va.gov/housing-assistance/home-loans/home-buying-process/" },

  // Pension
  pension: { title: "VA pension benefits", url: "https://www.va.gov/pension/" },
  pensionEligibility: { title: "Eligibility for Veterans Pension", url: "https://www.va.gov/pension/eligibility/" },
  pensionRates: { title: "Current pension rates for Veterans", url: "https://www.va.gov/pension/veterans-pension-rates/" },
  pensionAid: { title: "Aid and Attendance benefits and Housebound allowance", url: "https://www.va.gov/pension/aid-attendance-housebound/" },
  pensionApply: { title: "How to apply for a VA pension as a Veteran", url: "https://www.va.gov/pension/how-to-apply/" },
  pensionOrCompensation: { title: "How are pension benefits and disability compensation different?", url: "https://www.va.gov/resources/how-are-pension-benefits-and-disability-compensation-different/" },
} as const satisfies Record<string, Source>;
