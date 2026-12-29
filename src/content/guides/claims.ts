import { CRISIS_LINE } from "@/content/site";
import { defineGuide, DRAFT, payAlone } from "./define";
import { SOURCES as S } from "./sources";

/** Filing, evidence and exams, in the order a veteran meets them. */
export const CLAIM_GUIDES = [
  defineGuide({
    slug: "how-to-file-a-va-disability-claim",
    kind: "guide",
    title: "How to file a VA disability claim",
    summary: "The five ways to file, the evidence VA looks for, how to protect your start date, and what happens between filing and your decision letter.",
    category: "claims",
    keyPoints: [
      "VA looks for three things: a current condition, something that happened in service, and a link between the two.",
      "You can file online, by mail, in person, by fax, or with an accredited representative.",
      "You don't have to send evidence with your claim, but sending it early helps VA decide sooner.",
      "Starting the online form sets your potential start date. If you file on paper, send an intent to file first.",
      "Accredited Veterans Service Organization (VSO) representatives help with claims for free.",
    ],
    sections: [
      {
        heading: "What VA needs to see",
        paragraphs: [
          "VA pays disability compensation for conditions it connects to your service. For a first claim, the evidence has to support three points.",
        ],
        bullets: [
          "You have a current physical or mental disability",
          "An event, injury or disease happened during your active-duty service",
          "There is a link between the two. VA says it usually needs medical records or a medical opinion for this, and may also accept statements from people who know what happened",
        ],
        note: "Some conditions are presumptive. For those, VA assumes your service caused the condition, so you only need to show the diagnosis and that you meet the service requirements. If you had a condition before service and service made it worse, send what you have about how it was before you joined.",
        links: [{ label: "The PACT Act and presumptive conditions", href: "/guides/pact-act" }],
        sources: [S.eligibility, S.evidence],
      },
      {
        heading: "Which type of claim is yours?",
        paragraphs: ["VA uses different names for claims, and each one needs different evidence. Picking the right type first saves time."],
        table: {
          caption: "VA disability claim types",
          columns: ["Claim type", "Use it when", "What the evidence should show"],
          rows: [
            ["Original", "This is your first disability claim.", "The three points above."],
            ["New", "You have claimed before, and want to add a service-related condition you haven't claimed.", "The same three points, for the new condition."],
            ["Increased", "A condition VA already rated has gotten worse.", "Current evidence that it is worse."],
            ["Secondary", "A service-connected condition has caused another one, or made it worse.", "The other condition, and its link to the service-connected one."],
            ["Supplemental", "VA decided against you before, and you have new evidence or the law has changed.", "New and relevant evidence, or that you meet a new presumption."],
          ],
        },
        links: [
          { label: "How to ask for a rating increase", href: "/guides/va-disability-rating-increase" },
          { label: "How secondary claims work", href: "/guides/secondary-service-connection" },
          { label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" },
        ],
        sources: [S.claimTypes, S.evidence, S.secondaryRule],
      },
      {
        heading: "Evidence checklist",
        paragraphs: ["Use this list to see what you have and what you still need. VA can request some of these records for you if you give permission."],
        bullets: [
          "Your DD214 or other separation papers",
          "Your service treatment records",
          "Medical evidence about the condition, such as doctors' reports, X-rays and test results",
          "VA Forms 21-4142 and 21-4142a, if you want VA to request records from a private doctor or a Vet Center",
          "Statements from you or people who know about your condition: VA Form 21-10210 (a \"buddy statement\") or VA Form 21-4138",
          "VA Form 21-0781, for a mental health condition caused by a traumatic event in service. VA says it is optional, but it may help VA find records",
          "VA Forms 21-8940 and 21-4192, if a service-connected condition keeps you from holding a steady job",
        ],
        note: "If your Army or Air Force records were destroyed in the 1973 fire at the National Personnel Records Center in St. Louis, you can get help reconstructing them.",
        sources: [S.evidence],
      },
      {
        heading: "Protect your start date before you file",
        paragraphs: [
          "The effective date is the day your benefits can start. For most first claims it is the date VA gets your claim, or the date your condition began, whichever is later. If VA gets your claim within 1 year of the day you left active service, the date can go back to the day after you separated.",
          "If you file online, VA sets your potential date when you start the form, before you submit it. If you plan to file on paper, send an intent to file first. It gives you 1 year to finish.",
        ],
        example: {
          title: "the same condition, two filing dates",
          paragraphs: [
            "VA describes two veterans who both left service on September 30, 2013 with a hearing disability. VA got the first claim on July 5, 2014, within a year of separation. The effective date was October 1, 2013, the day after separation.",
            "VA got the second claim on November 15, 2014, more than a year after separation. That effective date was November 15, 2014, the day VA got it.",
          ],
        },
        links: [{ label: "How an intent to file works", href: "/guides/intent-to-file" }],
        sources: [S.effectiveDates, S.howToFile, S.intentToFile],
      },
      {
        heading: "Fully developed or standard?",
        paragraphs: [
          "You can send all your evidence at the start and certify there is nothing more. VA calls this a Fully Developed Claim, and it is the faster route. In a standard claim, VA takes on more of the evidence gathering, and says the process is slower.",
          "Choosing the Fully Developed route carries no risk. If you send something later, or VA needs other non-federal records, it moves your claim to the standard process.",
        ],
        table: {
          caption: "Two ways to handle evidence",
          columns: ["Topic", "Fully Developed Claim", "Standard claim"],
          rows: [
            ["Your part", "Send all your evidence with the form, and certify there is no more.", "Tell VA about related records it doesn't hold, and give it what it needs to ask for them."],
            ["VA's part", "Requests service and federal records you identify, and any exam it needs.", "Gathers federal records, and with your permission tries to get private ones."],
            ["If you add evidence later", "VA processes it as a standard claim.", "VA reviews it, and your claim goes back to the evidence step."],
          ],
        },
        sources: [S.fullyDeveloped, S.standardClaim, S.afterFiling],
      },
      {
        heading: "Five ways to file",
        paragraphs: ["The form is VA Form 21-526EZ, Application for Disability Compensation Benefits. You can use it in any of these ways."],
        bullets: [
          "Online at VA.gov. You can save the form and come back to it",
          "By mail: Department of Veterans Affairs, Claims Intake Center, PO Box 4444, Janesville, WI 53547-4444",
          "In person at a VA regional office",
          "By fax: 844-531-7818 in the U.S., or 248-524-4260 from outside the U.S.",
          "With an accredited VSO representative, attorney or claims agent. VSO representatives are always free; attorneys and claims agents can charge fees",
        ],
        links: [{ label: "Find a representative in your state", href: "/accredited-representatives" }],
        sources: [S.howToFile, S.accredited],
      },
      {
        heading: "What happens after you file",
        paragraphs: [
          "VA says disability-related claims took an average of 69.5 days to complete in November 2026. It updates that figure often, so check the current one on its page. Your time depends on the type of claim, how many conditions you claimed, and how long it takes to collect the evidence.",
        ],
        steps: [
          { title: "Claim received", body: "You see a message on screen if you filed online. If you mailed it, a letter comes about 1 week, plus mailing time, after VA gets it." },
          { title: "Initial review", body: "VA checks for basic information, such as your name and Social Security number, and contacts you if something is missing." },
          { title: "Evidence gathering", body: "VA may ask you for evidence, request records, or schedule a claim exam. This is usually the longest step." },
          { title: "Evidence review and rating", body: "VA reviews everything, decides the claim and sets a rating. If it needs more evidence, the claim goes back to step 3." },
          { title: "Decision letter and final review", body: "VA prepares your letter and a senior reviewer checks it. If you are eligible, it shows your rating, your monthly payment and the date payments start." },
          { title: "Claim decided", body: "You can download the letter from VA's claim status tool. VA also mails it. It should arrive within 10 business days, but can take longer." },
        ],
        note: "VA's own tracker splits this into eight steps. We grouped a few that happen together.",
        links: [{ label: "What to expect at a claim exam", href: "/guides/va-claim-exam" }],
        sources: [S.afterFiling],
      },
      {
        heading: "Mistakes that cost time",
        paragraphs: ["We put this list together from VA's pages. Most of these come down to timing or choosing the wrong form."],
        bullets: [
          "Missing a claim exam. VA says it delays your claim, and VA may decide on the evidence it already has",
          "Waiting to gather everything before you set a start date",
          "Leaving parts of the form blank. VA has to contact you when basic information is missing",
          "Filing a Supplemental Claim because a rated condition got worse. That needs a claim for increased compensation",
          "Ignoring a VA letter that asks for information",
        ],
        sources: [S.claimExam, S.howToFile, S.afterFiling, S.supplemental],
      },
    ],
    faqs: [
      {
        question: "Can someone file the claim for me?",
        answer: "You can appoint an accredited VSO representative, attorney or claims agent to help you file. VSO representatives are always free. VA says accredited attorneys and claims agents can charge fees.",
      },
      {
        question: "Do I have to send evidence with my claim?",
        answer: "No. VA says you don't have to submit any evidence, but anything you provide may help it decide. You have up to 1 year from the date VA receives your claim to send evidence. If you send nothing within 30 days, VA may decide sooner.",
      },
      {
        question: "Is there a deadline to file after I leave the service?",
        answer: "No. VA says there is no time limit for a claim filed after service, but the process may become more complex the longer you wait. Filing within 1 year of separation can also give you an earlier effective date.",
      },
      {
        question: "Can I file before I leave the military?",
        answer: "Yes, up to 180 days before. With 180 to 90 days left on active duty, you may be able to use the Benefits Delivery at Discharge program. With fewer than 90 days left, you can still file, and VA processes the claim after you separate.",
      },
    ],
    faqSources: [S.preDischarge],
    related: ["intent-to-file", "va-claim-exam", "disability-compensation", "decision-reviews"],
    ...DRAFT,
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "intent-to-file",
    kind: "guide",
    title: "Intent to file: protect your start date",
    summary: "What an intent to file does, when you need one and when the online form does it for you, and how the 1-year clock works.",
    category: "claims",
    keyPoints: [
      "An intent to file sets a potential start date for your benefits while you prepare your claim.",
      "You have 1 year to complete and file the claim.",
      "Starting a disability or pension form online with a verified VA.gov account does this for you.",
      "Each type of benefit needs its own intent to file, and you can have one active at a time for each.",
    ],
    sections: [
      {
        heading: "What it does",
        paragraphs: [
          "An intent to file tells VA that you plan to file a claim. It sets a potential start date, which VA calls an effective date. If VA approves your claim, you may be able to get retroactive payments: money for the time between your intent to file and the approval.",
          "You can use one for disability compensation, pension, or Dependency and Indemnity Compensation (DIC), which is paid to survivors. It also works if you plan to file a Supplemental Claim for one of these benefits.",
          "It is not a claim. VA doesn't decide anything until you file the claim itself.",
        ],
        sources: [S.intentToFile],
      },
      {
        heading: "Do you need to send one?",
        paragraphs: ["Often you don't. If you sign in to VA.gov with an identity-verified account and start one of these forms online, VA records your intent to file automatically."],
        table: {
          caption: "When a separate intent to file is needed",
          columns: ["What you plan to file", "Separate intent to file?"],
          rows: [
            ["Disability claim, online with a verified account", "No. Starting the form sets the date."],
            ["Supplemental Claim for disability, online with a verified account", "No. Starting the form sets the date."],
            ["Pension application, online with a verified account", "No. Starting the form sets the date."],
            ["Any of these on paper", "Yes, if you need time to prepare."],
            ["DIC application", "Yes. The automatic version doesn't cover it."],
            ["Supplemental Claim for a benefit other than disability", "Yes. The automatic version doesn't cover it."],
          ],
        },
        sources: [S.intentToFile, S.howToFile],
      },
      {
        heading: "How to send it",
        paragraphs: ["VA takes an intent to file in four ways."],
        bullets: [
          "Online at VA.gov",
          "By phone at 800-827-1000 (TTY: 711), Monday through Friday, 8:00 a.m. to 9:00 p.m. ET",
          "By mail, with VA Form 21-0966. The address is on the form",
          "In person",
        ],
        note: "An accredited representative can also help you send it. VSO representatives do this for free.",
        links: [{ label: "Find free help", href: "/free-help" }],
        sources: [S.intentToFile, S.accredited],
      },
      {
        heading: "How the 1-year clock works",
        paragraphs: [
          "Once you notify VA, you have 1 year to complete and file your claim. When you file, that intent to file is used up. VA won't apply it to any later claim. Until VA decides the claim, you can still add conditions you want it to consider.",
          "The limit is one active intent to file for each type of benefit. You can have one for disability compensation and one for pension at the same time. A second one for the same benefit has no effect while the first is still open.",
        ],
        example: {
          title: "two benefits, two dates",
          paragraphs: [
            "This one is VA's. You send an intent to file for disability compensation on April 2 and file the claim on July 15. Any benefits from that claim would have an effective date of April 2.",
            "You send a second intent to file, for pension, on September 1 and apply on November 30. That claim would have an effective date of September 1. The April date has no effect on it.",
          ],
        },
        sources: [S.intentToFile, S.intentRule],
      },
      {
        heading: "What an earlier date is worth",
        paragraphs: [
          `An earlier effective date can mean more months of back pay. Under the VA rates that took effect on December 1, 2026, a veteran with no dependents is paid ${payAlone(30)} a month at a 30% rating, ${payAlone(50)} at 50% and ${payAlone(70)} at 70%. Every month between your intent to file and your claim could count at the rate for your rating.`,
          "The date still depends on your facts. VA generally uses the later of two dates: when it got your claim or intent to file, or when your illness or injury began. So an intent to file can't move the date to before you had the condition.",
        ],
        links: [{ label: "See every VA rate", href: "/rates/disability-compensation" }],
        sources: [S.rates, S.effectiveDates, S.dateRule, S.intentRule],
      },
      {
        heading: "Common mistakes",
        paragraphs: ["The form is short, but these points catch people out."],
        bullets: [
          "Letting the year run out before filing the claim",
          "Expecting one intent to file to cover both disability compensation and pension",
          "Filing a claim for one condition and expecting the same date to apply to a second claim later",
          "Saving a paper form at home without telling VA. Only the online form sets a date before you submit it",
        ],
        note: "If you left active service less than a year ago, a claim VA gets within that year can already have an effective date as early as the day after you separated.",
        sources: [S.intentToFile, S.howToFile, S.effectiveDates],
      },
    ],
    faqs: [
      {
        question: "How long does an intent to file last?",
        answer: "1 year. VA says that after you notify it of your intent to file, you have 1 year to complete and file your claim.",
      },
      {
        question: "Do I need an intent to file if I file online?",
        answer: "Not for a disability claim, a Supplemental Claim for disability or a pension application, if you are signed in with an identity-verified account. Starting the form notifies VA automatically.",
      },
      {
        question: "Can I have more than one intent to file?",
        answer: "Yes, for different types of benefit. You can have one for disability compensation and another for pension, and VA says each benefit needs its own. For the same benefit, only one can be active at a time.",
      },
      {
        question: "Does an intent to file mean my claim will be approved?",
        answer: "No. It only sets a potential start date. VA still decides the claim on the evidence.",
      },
    ],
    related: ["how-to-file-a-va-disability-claim", "disability-compensation", "supplemental-claim"],
    ...DRAFT,
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "va-claim-exam",
    kind: "guide",
    title: "Your VA claim exam (C&P exam)",
    summary: "Why VA schedules a C&P exam, how to prepare, what the examiner can and can't do, how to reschedule, and how to get your report.",
    category: "claims",
    keyPoints: [
      "VA asks for an exam only when it needs more information to decide your claim.",
      "You can't book it yourself. VA or one of its contractors contacts you.",
      "If you can't make it, give at least 48 hours' notice.",
      "The examiner gathers information. They don't treat you, tell you results or decide your claim.",
      "Send any new medical records to VA before the exam, not at it.",
    ],
    sections: [
      {
        heading: "Why VA asks for an exam",
        paragraphs: [
          "A claim exam is also called a compensation and pension exam, or C&P exam. It helps VA decide whether your disability is connected to your service, and how to rate it.",
          "Not everyone has one. If your file already has enough medical evidence, VA can review your records instead. It calls this the Acceptable Clinical Evidence process.",
          "You may need more than one exam if you claim several conditions, and VA tries to put them on the same day. VA can also ask for a review exam later to see whether a condition has changed, or for another exam if you ask for a decision review.",
        ],
        sources: [S.claimExam],
      },
      {
        heading: "How scheduling works",
        paragraphs: [
          "Your local VA medical center or a VA contractor mails you a letter with the date and time. You may also get a call or an email. Call the number on the letter to confirm. That is also the time to ask for help with transportation or other accommodations.",
          "VA uses four contractors. If you get a call and want to check it, compare it with this list.",
        ],
        table: {
          caption: "VA's exam contractors",
          columns: ["Contractor", "Phone", "Caller ID shows"],
          rows: [
            ["Loyal Source Government Services", "833-832-7077", "VA Exam - Loyal Source"],
            ["OptumServe Health Services", "866-933-8387", "VA EXAM - Optum"],
            ["Leidos QTC Health Services", "800-682-9701", "VA EXAM-QTC"],
            ["Veterans Evaluation Services", "877-637-8387", "VA EXAM-VES"],
          ],
        },
        note: "Contractors try to find a place within 50 miles of your home, or 100 miles for a specialist such as a dental, eye, hearing or mental health examiner. They need your permission to book farther away. Some exams are by phone or video.",
        sources: [S.claimExam],
      },
      {
        heading: "If you need to reschedule",
        paragraphs: [
          "Tell the medical center or contractor at least 48 hours ahead, using the number on your letter, or call VA at 800-827-1000. Rescheduling may delay your claim.",
          "With a contractor you can reschedule only once per exam, and the new date must be within 5 days of the first one. If you can't make any of those days, tell the contractor. Then call VA, and it will start the process again when you are available.",
        ],
        sources: [S.claimExam],
      },
      {
        heading: "How to prepare",
        paragraphs: ["You don't need to bring anything. A little preparation still helps you give clear answers."],
        bullets: [
          "Send VA any new private medical records before the exam: upload them in the claim status tool, give them to your representative, or mail them to your regional office",
          "Plan to arrive 15 minutes early. If you are late, the examiner may cancel",
          "Wear comfortable clothes you can move in",
          "Look over your claim, so you remember which conditions you listed",
          "Think about how each condition affects you. The questions are often taken from VA's Disability Benefits Questionnaire for that condition, which you can read on VA.gov",
          "Arrange childcare if you need it. The conversation may cover sensitive topics",
        ],
        note: "Describe your condition as it is. You don't need to play it down, and you shouldn't overstate it. The examiner reviews your records too.",
        sources: [S.claimExam],
      },
      {
        heading: "What happens in the room",
        paragraphs: [
          "The exam can take 15 minutes or more than an hour. It depends on what you claimed and how much VA still needs to know. A VA provider or a contract provider does it.",
          "They may do a basic physical exam, which might not involve any physical contact. They may ask questions based on your medical records, and may ask you to get tests such as X-rays or blood work, at no cost to you.",
          "This is not a normal doctor's visit. The examiner won't treat you, refer you to anyone or prescribe medicine. They also can't answer questions about the claims process, tell you the results or decide your claim.",
        ],
        sources: [S.claimExam],
      },
      {
        heading: "Sensitive exams and mental health",
        paragraphs: [
          "You can ask for a male or female provider for a reproductive health, breast, rectal or mental health exam, or if your claim is related to military sexual trauma. For a sensitive physical exam, you can also ask for a medical assistant or chaperone to stay in the room.",
          "You can ask to have a family member or caregiver with you, but the examiner may ask them to wait outside.",
        ],
        note: `Talking about a hard experience can bring it back. If you need support before or after the exam, contact the ${CRISIS_LINE.name}, free and confidential, 24/7. ${CRISIS_LINE.call}, or ${CRISIS_LINE.text.charAt(0).toLowerCase()}${CRISIS_LINE.text.slice(1)}. You don't need to be enrolled in VA benefits.`,
        sources: [S.claimExam],
      },
      {
        heading: "If you miss the exam",
        paragraphs: [
          "Missing the exam will delay your claim. VA may also decide it on the evidence it already has, which could affect your benefits.",
          "If you missed it for a reason VA accepts as good cause, VA will schedule a new one. VA's examples are a death in your immediate family, being homeless, being hospitalized, or having a terminal illness.",
          "To explain, call 800-827-1000, upload a letter in the claim status tool, or mail a letter to the Department of Veterans Affairs, Evidence Intake Center, PO Box 4444, Janesville, WI 53547-4444.",
        ],
        sources: [S.claimExam],
      },
      {
        heading: "After the exam",
        paragraphs: [
          "The examiner writes a report and sends it to VA. VA reviews it with the rest of your file, then sends you a decision letter.",
          "You can't get the results from the examiner. To see the report, send VA Form 20-10206, a Freedom of Information Act or Privacy Act request, online, by mail or in person.",
          "VA repays travel to and from an exam at a VA medical center. A contractor repays travel to its own exams. If a contractor's payment hasn't come within 14 days, call the contractor. Active-duty service members and people who live outside the U.S. and its territories can't get travel pay for exams.",
        ],
        note: "If you had a bad experience, VA asks you to report it right away. You can call VA or the contractor, fill in the contractor's survey, or write a letter for your claim file.",
        links: [{ label: "What to do if you disagree with the decision", href: "/guides/decision-reviews" }],
        sources: [S.claimExam],
      },
    ],
    faqs: [
      {
        question: "What happens if I miss my C&P exam?",
        answer: "VA says missing it will delay your claim, and it may decide the claim on the evidence it already has. If you had good cause, such as a hospital stay or a death in your immediate family, VA will schedule a new exam. Contact VA as soon as you can.",
      },
      {
        question: "Does being sent for an exam mean my claim will be approved?",
        answer: "No. It means VA needs more information to decide. The exam report is one part of the evidence VA reviews.",
      },
      {
        question: "Can my own doctor do the exam?",
        answer: "Your own provider can examine you and fill out a Disability Benefits Questionnaire, then submit it to VA. VA won't pay for this. VA may still ask you to attend its own exam if it needs more information.",
      },
      {
        question: "What should I bring to a C&P exam?",
        answer: "VA says you don't need to bring anything. If you have new private medical records, send them to VA before the appointment. The examiner may look at records you bring, but can't submit them for you.",
      },
    ],
    related: ["how-to-file-a-va-disability-claim", "disability-compensation", "decision-reviews"],
    ...DRAFT,
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "va-disability-rating-increase",
    kind: "guide",
    title: "How to ask for a VA disability rating increase",
    summary: "When to file for an increase, the evidence VA asks for, how the effective date works, and what a higher rating does to your combined rating.",
    category: "claims",
    keyPoints: [
      "File a claim for increased compensation when a condition VA already rated has gotten worse.",
      "Send current evidence. VA asks for at least one of these: medical records or a medical opinion, or a statement from someone who knows your condition.",
      "File within 1 year of the date your evidence shows it got worse, and your pay can go back to that date.",
      "Raising one rating doesn't always raise your combined rating.",
      "VA can lower a rating if a condition has improved, but it has to warn you before it cuts your pay.",
    ],
    sections: [
      {
        heading: "Is an increase the right request?",
        paragraphs: ["An increase is for a condition that VA has already connected to your service and that is worse than when VA rated it. If that isn't your situation, another route fits better."],
        table: {
          caption: "Match your situation to the right request",
          columns: ["Your situation", "What to ask for"],
          rows: [
            ["A rated condition has gotten worse", "A claim for increased compensation"],
            ["You think VA made an error in a decision from the last year, and you have no new evidence", "A Higher-Level Review"],
            ["VA denied or decided a claim, and you have new and relevant evidence", "A Supplemental Claim"],
            ["A rated condition has caused another one, or made it worse", "A secondary claim"],
            ["Service-connected conditions keep you from holding a steady job", "Individual Unemployability"],
            ["You are recovering from surgery or a long hospital stay for a rated condition", "A temporary 100% rating"],
          ],
        },
        note: "VA is clear on one common mix-up: don't use a Supplemental Claim because a rated condition got worse. File for an increase.",
        links: [
          { label: "How secondary claims work", href: "/guides/secondary-service-connection" },
          { label: "Compare your decision review options", href: "/guides/decision-reviews" },
        ],
        sources: [S.claimTypes, S.supplemental, S.choosingReview, S.evidence, S.secondaryRule],
      },
      {
        heading: "The evidence to send",
        paragraphs: [
          "VA wants current evidence that the condition is worse. It asks for at least one of two kinds, and you can send both.",
        ],
        bullets: [
          "Medical records or a medical opinion from a health care provider: recent visits, test results, imaging, changes in treatment",
          "Lay evidence: a statement from you, a family member, a coworker or someone else who has seen the change. VA Form 21-10210 works for this",
        ],
        note: "Useful statements are specific. They say what you could do before, what you can't do now, how often it happens, and roughly when it changed. If a private doctor holds the records, VA Forms 21-4142 and 21-4142a let VA request them.",
        sources: [S.evidence, S.howToFile],
      },
      {
        heading: "How to file",
        paragraphs: ["You use the same form as a first claim, VA Form 21-526EZ. You can file online, by mail, in person, by fax or with an accredited representative."],
        steps: [
          { title: "Set your date", body: "Start the form online with a verified account, or send an intent to file if you are using paper." },
          { title: "List the condition", body: "Name the condition VA already rated, so VA can see you are asking for an increase and not claiming something new." },
          { title: "Send your evidence", body: "Upload it with the form if you can. You have up to 1 year from the date VA receives the claim, but VA may decide after 30 days." },
          { title: "Go to any exam VA schedules", body: "VA may need an exam to see how severe the condition is now." },
        ],
        links: [
          { label: "The full guide to filing", href: "/guides/how-to-file-a-va-disability-claim" },
          { label: "How to prepare for a claim exam", href: "/guides/va-claim-exam" },
        ],
        sources: [S.howToFile, S.intentToFile, S.claimExam],
      },
      {
        heading: "The 1-year rule for your effective date",
        paragraphs: [
          "Increases have their own effective-date rule. VA can go back to the earliest date you can show the disability increased, but only if it gets your claim within 1 year of that date. Otherwise the effective date is the date VA gets the claim.",
        ],
        example: {
          title: "how the year can matter",
          paragraphs: [
            "A veteran's medical records show that a rated back condition got worse on March 10, 2026. If VA gets the claim by early March 2027, the effective date can go back to March 10, 2026.",
            "If VA gets the claim on June 1, 2027, more than a year later, the effective date is June 1, 2027. We made up these dates to show the rule. Your own depend on your records.",
          ],
        },
        sources: [S.effectiveDates],
      },
      {
        heading: "What a higher rating does to your total",
        paragraphs: [
          "VA combines ratings instead of adding them, then rounds to the nearest 10%. So the same increase can change your payment, or leave it where it was.",
        ],
        table: {
          caption: `One 10% rating goes up, for a veteran with no dependents. Monthly VA rates effective December 1, 2026`,
          columns: ["Ratings", "Combined value", "Combined rating", "Monthly pay"],
          rows: [
            ["40% and 10%", "46", "50%", payAlone(50)],
            ["40% and 20%", "52", "50%", payAlone(50)],
            ["40% and 30%", "58", "60%", payAlone(60)],
          ],
        },
        note: "Here, going from 10% to 20% changes nothing in the monthly payment, and going to 30% does. Our calculator shows the same steps for your own ratings.",
        links: [{ label: "Work out your combined rating", href: "/tools/va-disability-calculator" }],
        sources: [S.ratings, S.rates],
      },
      {
        heading: "Can VA lower a rating instead?",
        paragraphs: [
          "It can. When you ask for an increase, VA looks at how severe the condition is now. If the evidence shows it has improved, VA can propose a lower rating. VA can also schedule an exam to check a rating when you haven't asked for anything.",
          "Its rules include some protections.",
        ],
        table: {
          caption: "Protections in VA's rules",
          columns: ["Your situation", "What the rules say"],
          rows: [
            ["A lower rating would cut what VA pays you now", "VA has to send you the proposal and its reasons first. You get 60 days to send evidence, and 30 days to ask for a hearing"],
            ["Your rating has stayed the same for 5 years or more", "VA has to look at your whole medical history. For conditions that come and go, it generally can't rely on a single exam"],
            ["A condition has been rated at or above a level for 20 years or more", "VA can't lower it below that level, unless the rating was based on fraud"],
          ],
        },
        note: "If you aren't sure how your evidence looks, ask an accredited VSO representative to go over your file before you ask for an increase. That help is free.",
        links: [{ label: "Find free help", href: "/free-help" }],
        sources: [S.reexams, S.clearError, S.stableRatings, S.keptRatings, S.accredited],
      },
      {
        heading: "Two related benefits",
        paragraphs: [
          "Individual Unemployability pays at the 100% rate if service-connected conditions keep you from holding a job that supports you. You need one condition rated at least 60%, or two or more with one at 40% and a combined rating of at least 70%. In some cases VA accepts lower ratings. Your rating itself doesn't change. The forms are VA Form 21-8940 and VA Form 21-4192.",
          "A temporary 100% rating covers some recoveries. Examples are more than 21 days in a hospital for a service-connected condition, surgery that needs at least 1 month of recovery, or a major joint immobilized by a cast.",
        ],
        sources: [S.unemployability, S.evidence],
      },
    ],
    faqs: [
      {
        question: "How often can I ask for an increase?",
        answer: "VA's claim pages don't list a limit. What matters is current evidence that the condition has gotten worse since VA rated it.",
      },
      {
        question: "Will VA send me to an exam?",
        answer: "It may. VA asks for an exam when it needs more information to decide. If your records already show how severe the condition is, VA may be able to use those instead.",
      },
      {
        question: "Can I ask for an increase and claim a new condition together?",
        answer: "Yes. VA uses the same form, VA Form 21-526EZ, for both. Each condition needs its own evidence.",
      },
      {
        question: "Do I need to pay someone to get an increase?",
        answer: "No. Accredited VSO representatives help with these claims for free. No one can promise you a rating. VA decides it on the evidence.",
      },
    ],
    faqSources: [S.accredited],
    related: ["va-claim-exam", "secondary-service-connection", "disability-compensation", "decision-reviews"],
    ...DRAFT,
    unlisted: true,
    publishedOn: "2026-12-27",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "secondary-service-connection",
    kind: "guide",
    title: "VA secondary conditions: how these claims work",
    summary: "What a secondary claim is, how to show that one condition caused or worsened another, and how a second rating changes your combined total.",
    category: "claims",
    keyPoints: [
      "A secondary claim is for a condition that a service-connected one caused or made worse.",
      "You need to show two things: the other condition, and the link to the service-connected one.",
      "VA usually needs medical records or a medical opinion for the link.",
      "You file it on the same form as any disability claim, VA Form 21-526EZ.",
    ],
    sections: [
      {
        heading: "What counts as secondary",
        paragraphs: [
          "Sometimes one condition leads to another. If VA has already connected the first to your service, you can claim the second as a secondary service-connected condition. You don't have to show that the new condition itself began in service.",
          "VA gives two examples. A veteran with a service-connected knee injury develops arthritis caused by that injury. A veteran whose high blood pressure VA has already connected to service develops heart disease caused by it.",
          "VA's rules also cover a condition that your service-connected one didn't cause but did make worse. VA calls this aggravation.",
        ],
        sources: [S.claimTypes, S.secondaryRule],
      },
      {
        heading: "What you need to show",
        paragraphs: ["VA asks for medical or lay evidence that both of these are true."],
        bullets: [
          "You have a new physical or mental condition",
          "There is a link between it and the disability VA has already determined is service connected",
        ],
        note: "VA says it usually needs medical records or medical opinions from health care providers to support the link. In certain circumstances it may also accept lay evidence, such as a buddy statement on VA Form 21-10210.",
        sources: [S.evidence],
      },
      {
        heading: "Showing the link",
        paragraphs: [
          "The link is the center of a secondary claim. A diagnosis shows what you have. It doesn't show why you have it.",
          "Ask the provider who treats the new condition whether, in their medical opinion, your rated condition caused it or made it worse. If they agree, ask them to put it in writing and explain why. These questions can help you prepare.",
        ],
        bullets: [
          "Do your records name both conditions, with dates?",
          "Which came first?",
          "Does a provider say in writing that one caused or worsened the other, and give the reason?",
          "Is there another possible cause in your records, and has the provider addressed it?",
          "Can someone close to you describe what changed, and when?",
        ],
        note: "If your own provider can't give an opinion, you can still file. VA may schedule a claim exam or ask for a medical opinion when it needs one to decide.",
        links: [{ label: "What to expect at a claim exam", href: "/guides/va-claim-exam" }],
        sources: [S.evidence, S.claimExam, S.fullyDeveloped],
      },
      {
        heading: "If it was made worse, not caused",
        paragraphs: [
          "Some conditions begin for another reason, then get worse because of a service-connected one. VA can connect that increase to your service. It doesn't count the part you already had, or the part that would have come with time anyway.",
          "VA needs a baseline to measure from: medical evidence of how severe the condition was before it got worse. If there is none, VA can use the earliest records from between that point and now. Without a baseline, its rules say it won't accept that the condition was made worse. These records help.",
        ],
        bullets: [
          "Dated records from before the condition got worse",
          "Recent records that show how severe it is now",
          "A medical opinion that the service-connected condition made it worse, beyond its natural progress, with the reasons",
        ],
        example: {
          title: "how VA works out the increase",
          paragraphs: [
            "Say VA would have rated a condition at 10% before it got worse, and at 30% now. None of the change is natural progress. VA takes 10 from 30, so the level of aggravation is 20%.",
            "We made up these numbers to show the rule.",
          ],
        },
        sources: [S.secondaryRule],
      },
      {
        heading: "When VA may assume the link",
        paragraphs: [
          "VA's rules name two situations where it links a second condition to a service-connected one without the usual proof. For a brain injury, VA does this unless there is clear evidence against it.",
        ],
        table: {
          caption: "Conditions VA links to another service-connected condition",
          columns: ["Service-connected condition", "What VA links to it"],
          rows: [
            ["Amputation of one lower limb at or above the knee, or of both at or above the ankles", "Heart disease and other cardiovascular disease"],
            ["Moderate or severe traumatic brain injury (TBI)", "Parkinson's disease and parkinsonism; unprovoked seizures; certain dementias within 15 years; depression within 3 years; hormone deficiency from changes to the hypothalamus or pituitary gland, within 12 months"],
            ["Mild TBI", "Depression within 12 months"],
          ],
        },
        note: "This is different from a presumptive condition, where VA assumes that your service itself caused an illness.",
        links: [{ label: "Presumptive conditions and the PACT Act", href: "/guides/pact-act" }],
        sources: [S.secondaryRule, S.evidence, S.eligibility],
      },
      {
        heading: "How to file",
        paragraphs: [
          "Use VA Form 21-526EZ, online or on paper, and say which rated condition you believe caused the other one or made it worse. Starting the form online with a verified account sets your potential start date. If you use paper, an intent to file does the same.",
          "Pick the right route first. The table shows claims that are easy to confuse.",
        ],
        table: {
          caption: "Secondary claims and their neighbors",
          columns: ["What happened", "Claim type"],
          rows: [
            ["A rated condition caused another condition, or made it worse", "Secondary claim"],
            ["A rated condition got worse", "Increased claim"],
            ["A condition you never claimed began in service", "New claim"],
            ["VA already denied this secondary condition, and you now have new and relevant evidence", "Supplemental Claim"],
          ],
        },
        links: [
          { label: "The full guide to filing", href: "/guides/how-to-file-a-va-disability-claim" },
          { label: "How to ask for a rating increase", href: "/guides/va-disability-rating-increase" },
          { label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" },
        ],
        sources: [S.claimTypes, S.howToFile, S.intentToFile],
      },
      {
        heading: "What it does to your combined rating",
        paragraphs: [
          "A secondary condition gets its own rating, and VA combines it with your others. The second rating applies only to the part of you that isn't already rated.",
        ],
        example: {
          title: "adding a 20% rating",
          paragraphs: [
            `A veteran with no dependents has a 50% rating for a knee condition and is paid ${payAlone(50)} a month. VA then connects arthritis as secondary and rates it 20%.`,
            `VA's table combines 50 and 20 to 60, so the combined rating is 60% and the payment is ${payAlone(60)} a month, at VA rates effective December 1, 2026. The two ratings don't add up to 70%.`,
          ],
        },
        links: [{ label: "Try your own ratings in the calculator", href: "/tools/va-disability-calculator" }],
        sources: [S.ratings, S.rates],
      },
      {
        heading: "If VA says no",
        paragraphs: [
          "Your decision letter explains why. If the problem was missing proof of the link, a new medical opinion may be new and relevant evidence for a Supplemental Claim. VA uses that very example: a medical report stating that a service-connected injury led to a mental health condition VA had denied.",
          "If you think VA overlooked something that was already in your file, a Higher-Level Review may fit better. You have 1 year from the date on the letter to ask for one.",
        ],
        links: [{ label: "Compare your review options", href: "/guides/decision-reviews" }],
        sources: [S.supplemental, S.higherLevel],
      },
    ],
    faqs: [
      {
        question: "Can a mental health condition be secondary to a physical one?",
        answer: "It can be claimed that way. One of VA's own examples is a medical report stating that a service-connected injury led to a mental health condition. You need evidence of the condition and of the link.",
      },
      {
        question: "Do I need a medical opinion for a secondary claim?",
        answer: "VA says it usually needs medical records or medical opinions to support the link, and may accept lay evidence in certain circumstances. If VA needs more to decide, it may schedule an exam or get an opinion itself.",
      },
      {
        question: "Can I file a secondary claim before the first condition is rated?",
        answer: "You can list both conditions on the same form. VA can only connect the second one as secondary if it connects the first one to your service. An accredited VSO representative can check how you list them, for free.",
      },
    ],
    faqSources: [S.accredited, S.secondaryRule, S.howToFile],
    related: ["how-to-file-a-va-disability-claim", "va-disability-rating-increase", "supplemental-claim"],
    ...DRAFT,
    unlisted: true,
    publishedOn: "2026-12-27",
    updatedOn: "2026-12-30",
  }),
];
