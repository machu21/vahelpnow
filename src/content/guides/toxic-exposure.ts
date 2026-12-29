import { defineGuide, DRAFT } from "./define";
import { SOURCES as S } from "./sources";

/** Conditions VA presumes are linked to toxic exposure in service. Lists are copied from VA's pages; re-check them on review. */
export const TOXIC_EXPOSURE_GUIDES = [
  defineGuide({
    slug: "pact-act",
    kind: "guide",
    title: "The PACT Act: burn pits, Agent Orange and claims",
    summary: "The conditions, places and dates the PACT Act covers, what presumptive means, and what to do if VA denied you before.",
    category: "disability",
    keyPoints: [
      "For a presumptive condition, you don't have to prove that service caused it. You show the diagnosis and that you meet the service requirements.",
      "The PACT Act added more than 20 presumptive conditions for burn pits and other toxic exposures, and 2 for Agent Orange.",
      "If VA denied the condition before and it is now presumptive, file a Supplemental Claim.",
      "There is no deadline to file, but filing sooner can mean payments start sooner.",
      "Many veterans can enroll in VA health care under this law without a disability rating.",
    ],
    sections: [
      {
        heading: "What \"presumptive\" means",
        paragraphs: [
          "Most disability claims need proof that your service caused the condition. For some conditions, VA assumes that link. It calls these presumptive conditions. In most cases you still need a diagnosis, and you always need to have served in one of the places and times on VA's lists.",
          "The PACT Act is a 2022 law that made those lists longer. Its full name is the Sergeant First Class Heath Robinson Honoring our Promise to Address Comprehensive Toxics Act. VA added more conditions in January 2025 for other exposures, including fine particulate matter. They are included in the burn pit lists below.",
        ],
        sources: [S.pact, S.burnPits],
      },
      {
        heading: "Burn pits: where and when",
        paragraphs: ["If you served in one of these places on or after the date shown, VA presumes you were exposed to burn pits or other toxins. The airspace above the listed countries counts too."],
        table: {
          caption: "Presumed exposure to burn pits and other toxins",
          columns: ["Service on or after", "Places"],
          rows: [
            ["September 11, 2001", "Afghanistan, Djibouti, Egypt, Jordan, Lebanon, Syria, Uzbekistan, Yemen"],
            ["August 2, 1990", "Bahrain, Iraq, Kuwait, Oman, Qatar, Saudi Arabia, Somalia, United Arab Emirates"],
            ["August 2, 1990 (waters and border zone)", "Arabian Sea, Gulf of Aden, Gulf of Oman, Persian Gulf, Red Sea, and the neutral zone between Iraq and Saudi Arabia"],
          ],
        },
        sources: [S.burnPits, S.pact],
      },
      {
        heading: "Burn pits: the conditions",
        paragraphs: ["VA lists these as presumptive for Gulf War era and post-9/11 veterans who meet the service requirements."],
        table: {
          caption: "Presumptive conditions for burn pits and other toxic exposures",
          columns: ["Type", "Conditions"],
          rows: [
            [
              "Cancers",
              "Brain; gastrointestinal, any type; glioblastoma; genitourinary; head, any type; hematologic and lymphatic; lymphoma, any type; melanoma; neck, any type; pancreatic; reproductive, any type; respiratory, any type",
            ],
            [
              "Illnesses",
              "Asthma diagnosed after service; chronic bronchitis; chronic obstructive pulmonary disease (COPD); chronic rhinitis; chronic sinusitis; constrictive or obliterative bronchiolitis; emphysema; granulomatous disease; interstitial lung disease; pleuritis; pulmonary fibrosis; sarcoidosis",
            ],
          ],
        },
        note: "VA's PACT Act page also names kidney cancer. The lists change, so check VA's current page before you decide that a condition isn't covered.",
        sources: [S.burnPits, S.pact],
      },
      {
        heading: "Agent Orange: where and when",
        paragraphs: ["VA presumes exposure to Agent Orange if you served in one of these places during the dates shown. The PACT Act added the last five."],
        table: {
          caption: "Presumed exposure to Agent Orange",
          columns: ["Place", "Dates"],
          rows: [
            ["Republic of Vietnam, its inland waterways, or a vessel within 12 nautical miles seaward of the line VA uses for Vietnam and Cambodia", "January 9, 1962 to May 7, 1975"],
            ["In or near the Korean demilitarized zone (DMZ)", "September 1, 1967 to August 31, 1971"],
            ["Any U.S. or Royal Thai military base in Thailand", "January 9, 1962 to June 30, 1976"],
            ["Laos", "December 1, 1965 to September 30, 1969"],
            ["Cambodia, at Mimot or Krek in Kampong Cham Province", "April 16, 1969 to April 30, 1969"],
            ["Guam or American Samoa, or their territorial waters", "January 9, 1962 to July 31, 1980"],
            ["Johnston Atoll, or a ship that called there", "January 1, 1972 to September 30, 1977"],
          ],
        },
        note: "Exposure can also be presumed if you had repeated contact with certain C-123 aircraft, or helped transport, test, store or use Agent Orange.",
        sources: [S.agentOrange, S.pact],
      },
      {
        heading: "Agent Orange: the conditions",
        paragraphs: [
          "The PACT Act added two conditions: high blood pressure (hypertension) and monoclonal gammopathy of undetermined significance (MGUS). They join a longer list.",
        ],
        table: {
          caption: "Presumptive conditions for Agent Orange",
          columns: ["Type", "Conditions"],
          rows: [
            ["Cancers", "Bladder cancer; chronic B-cell leukemia; Hodgkin's disease; multiple myeloma; non-Hodgkin's lymphoma; prostate cancer; respiratory cancers, including lung cancer; some soft tissue sarcomas"],
            ["Illnesses", "AL amyloidosis; diabetes type 2; high blood pressure; hypothyroidism; ischemic heart disease; MGUS; parkinsonism; Parkinson's disease"],
            ["Illnesses with a time limit", "Chloracne and similar conditions; early-onset peripheral neuropathy; porphyria cutanea tarda. Each must be at least 10% disabling within 1 year of exposure"],
          ],
        },
        sources: [S.agentOrange],
      },
      {
        heading: "Radiation",
        paragraphs: ["The law also added three response efforts. If you took part in one, VA presumes you were exposed to radiation."],
        bullets: [
          "Cleanup of Enewetak Atoll, January 1, 1977 to December 31, 1980",
          "Cleanup of the B-52 bomber off Palomares, Spain, January 17, 1966 to March 31, 1967",
          "Response to the B-52 fire near Thule Air Force Base, Greenland, January 21, 1968 to September 25, 1968",
        ],
        note: "VA also presumes radiation exposure for other places and duties. This is not the full list.",
        sources: [S.pact],
      },
      {
        heading: "Gulf War illness",
        paragraphs: [
          "Some veterans who served in the Gulf War region have symptoms that doctors can't fully explain. VA presumes these are linked to service if you served in a listed place on or after August 2, 1990 and have been ill for at least 6 months. They can be diagnosed at any time after you leave.",
        ],
        bullets: [
          "Chronic fatigue syndrome",
          "Fibromyalgia",
          "Functional gastrointestinal disorders",
          "Medically unexplained chronic multisymptom illness",
          "Other undiagnosed illnesses, with signs such as muscle and joint pain, headaches, or heart and blood vessel symptoms",
        ],
        note: "The places include Afghanistan, Bahrain, Egypt, Iraq, Israel, Jordan, Kuwait, Oman, Qatar, Saudi Arabia, Syria, Turkey, the United Arab Emirates and nearby waters. The airspace doesn't count for some of them. VA also presumes some infectious diseases, such as malaria and West Nile virus, and most of those have a 1-year limit.",
        sources: [S.gulfWar],
      },
      {
        heading: "Camp Lejeune water",
        paragraphs: [
          "VA also has a presumption for contaminated drinking water at Marine Corps Base Camp Lejeune and Marine Corps Air Station New River, in North Carolina. It applies if you served there for at least 30 days in total between August 1, 1953 and December 31, 1987, you didn't receive a dishonorable discharge, and you have one of these eight conditions.",
        ],
        bullets: [
          "Adult leukemia",
          "Aplastic anemia and other myelodysplastic syndromes",
          "Bladder cancer",
          "Kidney cancer",
          "Liver cancer",
          "Multiple myeloma",
          "Non-Hodgkin's lymphoma",
          "Parkinson's disease",
        ],
        note: "When you file, say that you are applying for a Camp Lejeune presumptive condition. VA has a separate, longer list for health care, and may also pay some care costs for family members who lived there.",
        sources: [S.lejeune],
      },
      {
        heading: "How to claim",
        paragraphs: ["What you file depends on where you are with VA today."],
        table: {
          caption: "What to do next",
          columns: ["Your situation", "What to file"],
          rows: [
            ["You have never claimed the condition", "A new claim on VA Form 21-526EZ"],
            ["VA denied it before, and it is now presumptive", "A Supplemental Claim"],
            ["Your claim is still being decided", "Nothing. VA says it will treat the condition as presumptive if it was added after you filed"],
            ["Your condition or place isn't on the list", "You can still claim, but you need evidence that connects the condition to your service"],
          ],
        },
        note: "For a presumptive claim, send medical records that show the diagnosis and how severe it is, and military records that show where and when you served.",
        links: [
          { label: "How to file a VA disability claim", href: "/guides/how-to-file-a-va-disability-claim" },
          { label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" },
          { label: "Protect your start date with an intent to file", href: "/guides/intent-to-file" },
        ],
        sources: [S.pact, S.burnPits, S.evidence, S.howToFile],
      },
      {
        heading: "Your effective date after a law change",
        paragraphs: [
          "When a law or VA rule changes, special date rules can apply. If VA gets your claim within 1 year of the change, your effective date may be the date of the change. If you claim or ask for a review more than 1 year after it, the date may go back up to 1 year before VA got your request.",
          "These dates are easy to get wrong. If VA denied you before, ask an accredited VSO representative to check which date applies. That help is free.",
        ],
        links: [{ label: "Find free help", href: "/free-help" }],
        sources: [S.effectiveDates, S.accredited],
      },
      {
        heading: "Health care and screenings",
        paragraphs: [
          "If you meet the basic service and discharge requirements, you can enroll in VA health care now, without applying for disability first, if any of these is true: you served in the Vietnam War, the Gulf War, Iraq, Afghanistan or another combat zone after 9/11; you deployed in support of the Global War on Terror; or you were exposed to toxins or other hazards in service, at home or abroad.",
          "Every veteran enrolled in VA health care is offered a toxic exposure screening, with a follow-up at least once every 5 years. Ask about it at your next appointment, or contact your local VA health facility for an earlier one.",
        ],
        links: [{ label: "Who can get VA health care", href: "/benefits/health-care" }],
        sources: [S.pact, S.healthEligibility],
      },
      {
        heading: "For surviving family members",
        paragraphs: ["Survivors may also be able to claim. VA lists these benefits, each with its own rules."],
        bullets: [
          "Dependency and Indemnity Compensation (DIC), a monthly payment if the veteran died from a service-connected disability",
          "A one-time accrued benefits payment, if VA owed the veteran unpaid benefits",
          "Survivors Pension, for the surviving spouse or child of a veteran with wartime service",
        ],
        note: "If VA denied a DIC claim before and you think you are now eligible, VA says you can submit a new application. You don't need to wait for VA to contact you.",
        sources: [S.pact],
      },
    ],
    faqs: [
      {
        question: "Is it too late to file a PACT Act claim?",
        answer: "No. VA says veterans and survivors can file for PACT Act benefits at any time. Filing sooner can mean payments start sooner.",
      },
      {
        question: "My condition isn't on the list. Can I still file?",
        answer: "Yes. You need to send more evidence to show how the condition is connected to your service. The list only decides which conditions VA links to service without that proof.",
      },
      {
        question: "Does VA review my old denied claim automatically?",
        answer: "VA says it will try to contact people it thinks may now be eligible, but you don't need to wait. You can file a Supplemental Claim now.",
      },
      {
        question: "Is a toxic exposure screening the same as a claim exam?",
        answer: "No. The screening is part of VA health care. It asks about exposures and points you to benefits and resources. To get disability compensation, you still need to file a claim.",
      },
    ],
    related: ["disability-compensation", "supplemental-claim", "health-care", "how-to-file-a-va-disability-claim"],
    ...DRAFT,
    unlisted: true,
    publishedOn: "2026-12-28",
    updatedOn: "2026-12-30",
  }),
];
