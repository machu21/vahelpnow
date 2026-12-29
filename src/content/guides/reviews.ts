import { defineGuide, reviewedBy } from "./define";
import { SOURCES as S } from "./sources";

/** What to do after a decision you disagree with: the overview, then one guide per option. */
export const REVIEW_GUIDES = [
  defineGuide({
    slug: "decision-reviews",
    kind: "guide",
    title: "Disagree with a VA decision? Your review options",
    summary: "Supplemental Claim, Higher-Level Review or Board Appeal: what each one is for, the deadlines, how long they take, and how to choose.",
    category: "appeals",
    keyPoints: [
      "You have three options: a Supplemental Claim, a Higher-Level Review or a Board Appeal.",
      "New evidence usually points to a Supplemental Claim. An error in the decision points to a Higher-Level Review.",
      "For most benefits you have 1 year from the date on your decision letter to ask for a Higher-Level Review or Board Appeal.",
      "You can file a Supplemental Claim at any time, but VA recommends filing within 1 year to keep your effective date.",
      "Accredited VSO representatives help with decision reviews for free.",
    ],
    sections: [
      {
        heading: "The three options side by side",
        paragraphs: [
          "These options cover decisions dated on or after February 19, 2019. You can use them for almost any benefit decision, including service connection, a rating, an effective date, education, home loans and health care eligibility.",
        ],
        table: {
          caption: "VA decision review options. Time goals are VA's own, for claims not related to health care",
          columns: ["Option", "Who looks at it", "New evidence?", "Deadline", "VA's time goal"],
          rows: [
            ["Supplemental Claim", "A VA reviewer", "Yes. It has to be new and relevant, unless the law changed.", "None, but file within 1 year to keep your effective date.", "125 days on average"],
            ["Higher-Level Review", "A higher-level reviewer", "No.", "1 year from the date on your letter.", "125 days on average"],
            ["Board Appeal", "A Veterans Law Judge", "Depends on the type of appeal you choose.", "1 year from the date on your letter.", "365, 550 or 730 days, by type"],
          ],
        },
        sources: [S.decisionReviews, S.choosingReview, S.supplemental, S.higherLevel, S.boardAppeal],
      },
      {
        heading: "How to choose",
        paragraphs: ["Start with your decision letter. Find the date on it, the reason VA gave for each condition, and the evidence it lists. Then work through these questions."],
        steps: [
          { title: "Do you have evidence VA hasn't considered, or know where it is?", body: "A Supplemental Claim is built for this. VA can also help you get records you identify." },
          { title: "Has the law changed since the decision?", body: "A Supplemental Claim also covers this. The PACT Act is VA's example." },
          { title: "Is the evidence complete, but the decision looks wrong?", body: "Consider a Higher-Level Review. VA's examples are not applying the rating criteria correctly, or not getting records you asked it to get." },
          { title: "Do you want a judge to decide, or to speak to one?", body: "Consider a Board Appeal. It is the slowest route, and the only one that includes a hearing with a Veterans Law Judge." },
          { title: "Has a rated condition gotten worse since the decision?", body: "That isn't a review. File a claim for increased compensation." },
        ],
        links: [
          { label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" },
          { label: "How a Higher-Level Review works", href: "/guides/higher-level-review" },
          { label: "How a Board Appeal works", href: "/guides/board-appeal" },
          { label: "How to ask for a rating increase", href: "/guides/va-disability-rating-increase" },
        ],
        sources: [S.choosingReview, S.supplemental, S.boardAppeal],
      },
      {
        heading: "Deadlines",
        paragraphs: [
          "The clock starts on the date printed on your decision letter, not the day it arrives. Most VA benefits give you 1 year to ask for a Higher-Level Review or a Board Appeal. Some have shorter limits, so check your letter: it states your deadline.",
          "After 1 year has passed, a Supplemental Claim is the only one of the three still open to you.",
          "There is one narrow exception outside these options. You can ask VA at any time to correct a clear and unmistakable error in a final decision. VA's rules call this a very specific and rare kind of error: it has to be plain that the result would have been different without it. Get help from an accredited representative before you try this.",
        ],
        table: {
          caption: "Time limits, counted from the date on the decision letter",
          columns: ["Request", "Time limit"],
          rows: [
            ["Higher-Level Review", "1 year for most benefits"],
            ["Board Appeal", "1 year for most benefits"],
            ["Board Appeal for a contested claim", "60 days"],
            ["Supplemental Claim", "No limit. Within 1 year is recommended"],
            ["Appeal of a Board decision to the U.S. Court of Appeals for Veterans Claims", "120 days, filed with the Court"],
          ],
        },
        note: "A contested claim is when you and someone else claim a benefit that only one person can have. A Board Appeal is the only option for those.",
        sources: [S.reviewFaq, S.choosingReview, S.afterBoard, S.boardAppeal, S.clearError],
      },
      {
        heading: "Changing your mind",
        paragraphs: [
          "You can often switch while VA is still deciding. To move from a Supplemental Claim or Higher-Level Review, send a signed letter that withdraws the first request, and submit a new request for the option you want.",
          "The same deadlines apply. You can switch to a Higher-Level Review or Board Appeal only within 1 year from the date on your decision letter. You can leave a Board Appeal if you haven't sent new evidence or had a hearing, and the Board hasn't decided.",
        ],
        note: "If you haven't heard back, don't send a second request. VA asks you to call 800-827-1000 (TTY: 711) instead.",
        sources: [S.afterReviewRequest],
      },
      {
        heading: "If you disagree with the review",
        paragraphs: ["A review isn't always the end. What you can do next depends on what you have just had decided."],
        table: {
          caption: "Your next options after each decision",
          columns: ["You just got a decision on a", "You can ask for", "You can't ask for"],
          rows: [
            ["Supplemental Claim", "A Higher-Level Review, a Board Appeal, or another Supplemental Claim with more new evidence", "No restriction listed"],
            ["Higher-Level Review", "A Board Appeal, or a Supplemental Claim with new evidence", "A second Higher-Level Review of the same issue"],
            ["Board Appeal", "A Supplemental Claim with new evidence, or an appeal to the Court", "A Higher-Level Review, or a second Board Appeal in a row"],
          ],
        },
        sources: [S.choosingReview, S.higherLevel, S.boardAppeal, S.afterBoard],
      },
      {
        heading: "Decisions that follow other rules",
        paragraphs: ["Three kinds of disagreement don't use the options above in the usual way."],
        bullets: [
          "A decision by your VA care team about your treatment. VA handles these as Clinical Appeals",
          "A decision dated before February 19, 2019 that you already appealed. It stays in the older \"legacy\" system unless you are able to opt in to the new one",
          "A contested claim. It goes only to the Board, within 60 days",
        ],
        sources: [S.decisionReviews, S.reviewFaq, S.choosingReview],
      },
      {
        heading: "Get free help before you choose",
        paragraphs: [
          "Choosing well depends on what is in your file, which a representative can help you read. An accredited VSO representative does this for free. Accredited attorneys and claims agents can charge fees after VA has decided your initial claim, so ask about the amount and how it is paid before you sign.",
          "VA also has an online tool that asks questions about your disability claim and shows which options are open to you.",
        ],
        links: [
          { label: "Find free help", href: "/free-help" },
          { label: "Find a representative in your state", href: "/accredited-representatives" },
        ],
        sources: [S.accredited, S.accreditedFaq, S.decisionReviews],
      },
    ],
    faqs: [
      {
        question: "Can I add new evidence to a Higher-Level Review?",
        answer: "No. VA says you can't submit new evidence with a Higher-Level Review. A Supplemental Claim is the option for new and relevant evidence, and two types of Board Appeal also accept it.",
      },
      {
        question: "What if I missed the 1-year deadline?",
        answer: "You can still file a Supplemental Claim. It has no deadline, but you need new and relevant evidence or a change in the law. Filing after 1 year can cost you your earlier effective date.",
      },
      {
        question: "Which review option is fastest?",
        answer: "VA's goal is an average of 125 days for both Supplemental Claims and Higher-Level Reviews that aren't about health care. In November 2026, Supplemental Claims for disability compensation or pension took an average of 59 days. Board Appeals take longer.",
      },
      {
        question: "Do I need a lawyer to ask for a review?",
        answer: "No. You can ask for any of the three yourself, or get free help from an accredited VSO representative.",
      },
    ],
    related: ["supplemental-claim", "higher-level-review", "board-appeal", "disability-compensation"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "supplemental-claim",
    kind: "guide",
    title: "VA Supplemental Claim: reopen a decision",
    summary: "When a Supplemental Claim fits, what counts as new and relevant evidence, how to file VA Form 20-0995, and how long it takes.",
    category: "appeals",
    keyPoints: [
      "Use a Supplemental Claim when you have new and relevant evidence, or when the law has changed.",
      "There is no deadline, but VA recommends filing within 1 year of your decision letter to keep your effective date.",
      "It is not for a rated condition that has gotten worse. That needs a claim for increased compensation.",
      "In November 2026, VA took an average of 59 days on these claims for disability and pension.",
    ],
    sections: [
      {
        heading: "When it fits",
        paragraphs: ["A Supplemental Claim asks VA to look again at something it has already decided. Both of these have to be true: VA decided your claim in the past, and it isn't a contested claim. You also need at least one of these."],
        bullets: [
          "New and relevant evidence, which you send or ask VA to get",
          "A change in the law that affects your claim, such as the PACT Act",
        ],
        note: "If your rated condition got worse, VA says not to use a Supplemental Claim. If nothing is new and you think VA made an error, look at a Higher-Level Review.",
        links: [
          { label: "How to ask for a rating increase", href: "/guides/va-disability-rating-increase" },
          { label: "How a Higher-Level Review works", href: "/guides/higher-level-review" },
        ],
        sources: [S.supplemental, S.choosingReview],
      },
      {
        heading: "What \"new and relevant\" means",
        paragraphs: [
          "Evidence is new if VA hasn't considered it before. It is relevant if it proves or disproves something in your claim. It has to be both. A second copy of a record VA already had isn't new, and a new record about an unrelated condition isn't relevant.",
        ],
        table: {
          caption: "VA's own examples",
          columns: ["What VA denied", "New and relevant evidence"],
          rows: [
            ["A mental health condition", "A medical report stating that a service-connected injury led to the condition."],
            ["Back pain", "A statement from a fellow service member who saw the incident and describes how the condition has affected the veteran."],
            ["Elbow pain, because the VA exam found no problem", "An X-ray taken 2 years later that shows arthritis."],
          ],
        },
        sources: [S.supplemental, S.claimTypes],
      },
      {
        heading: "Find the gap in your decision",
        paragraphs: [
          "Your decision letter gives VA's reasons. Match your evidence to the reason, because that is what makes it relevant. For a disability claim, the gap is usually one of three.",
        ],
        table: {
          caption: "Evidence that can fill each gap",
          columns: ["VA said", "Evidence to look for"],
          rows: [
            ["You don't have a current diagnosis", "Recent medical records, test results or imaging that show the condition"],
            ["Nothing in your records shows it began in service", "Service treatment or personnel records, or a statement from someone who was there"],
            ["There is no link between the two", "A medical opinion that explains the connection"],
          ],
        },
        note: "This table is our summary of the three points VA asks a first claim to show. Your letter may give a different reason.",
        sources: [S.evidence, S.supplemental],
      },
      {
        heading: "How to file",
        paragraphs: ["The form is VA Form 20-0995, Decision Review Request: Supplemental Claim."],
        steps: [
          { title: "Pick your route", body: "You can file online for a disability compensation claim. For other benefits, file by mail, in person or with a representative." },
          { title: "List what you disagree with", body: "Have your decision letter beside you, so you can give the issue and the decision date." },
          { title: "Add your evidence", body: "Send it with the form, or name the facility and the treatment dates so VA can ask for it. For a private provider, include VA Form 21-4142." },
          { title: "Send it to the right address", body: "For disability compensation: Department of Veterans Affairs, Claims Intake Center, PO Box 4444, Janesville, WI 53547. For pension and survivor benefits, the box is PO Box 5365. You can also take it to a VA regional office, unless it is about health care benefits." },
        ],
        note: "Unless your claim is based on a change in the law, the application isn't complete without new and relevant evidence, or evidence you ask VA to gather.",
        sources: [S.supplemental],
      },
      {
        heading: "When the law has changed",
        paragraphs: [
          "If VA denied you before and the condition is now presumptive, you don't have to prove that service caused it. You need medical evidence that shows the diagnosis and how severe it is, and you need to meet the service requirements.",
          "VA may contact people it thinks are now eligible, but it says you don't need to wait to hear from it.",
        ],
        links: [{ label: "What the PACT Act changed", href: "/guides/pact-act" }],
        sources: [S.supplemental, S.pact],
      },
      {
        heading: "Timing and your effective date",
        paragraphs: [
          "You can file at any time. VA recommends filing within 1 year from the date on your decision letter, so you can keep your effective date. That date decides how far back any payment can go.",
          "For a disability claim, starting the form online with an identity-verified account also records an intent to file. Supplemental Claims for other benefits don't get this automatically.",
        ],
        links: [{ label: "How an intent to file works", href: "/guides/intent-to-file" }],
        sources: [S.reviewFaq, S.intentToFile],
      },
      {
        heading: "After you file",
        paragraphs: [
          "VA took an average of 59 days to complete Supplemental Claims for disability compensation or pension in November 2026. Its goal is 125 days for claims that aren't related to health care.",
          "You don't need to do anything unless VA writes to ask for more. If it schedules an exam, go. You can ask for a hearing at any time in the process, through Ask VA or by calling 800-827-1000.",
          "If you disagree with the result, you can request a Higher-Level Review, a Board Appeal, or file another Supplemental Claim with more new and relevant evidence.",
        ],
        links: [{ label: "Compare all three options", href: "/guides/decision-reviews" }],
        sources: [S.supplemental],
      },
    ],
    faqs: [
      {
        question: "Is there a deadline for a Supplemental Claim?",
        answer: "No. You can file one at any time after a decision. VA recommends filing within 1 year from the date on your decision letter to keep your effective date.",
      },
      {
        question: "Can a buddy statement be new evidence?",
        answer: "Yes. VA gives this as an example: a fellow service member who saw the incident writes a statement about what happened and how the condition has affected you.",
      },
      {
        question: "How many Supplemental Claims can I file?",
        answer: "VA's page doesn't list a limit. After a Supplemental Claim decision, you can file another if you have more new and relevant evidence.",
      },
      {
        question: "Can VA get the new evidence for me?",
        answer: "It can help. Give VA the name of the facility that treated you and the dates. For a private provider, you also need to give permission on VA Form 21-4142.",
      },
    ],
    related: ["decision-reviews", "higher-level-review", "va-disability-rating-increase"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-12-28",
    updatedOn: "2026-12-28",
  }),
  defineGuide({
    slug: "higher-level-review",
    kind: "guide",
    title: "VA Higher-Level Review: when VA got it wrong",
    summary: "When to ask for a Higher-Level Review, how the informal conference works, how to file VA Form 20-0996, and what can come out of it.",
    category: "appeals",
    keyPoints: [
      "A higher-level reviewer looks at the same evidence again. You can't add anything new.",
      "Ask within 1 year of the date on your decision letter.",
      "You can ask for one informal conference, a call where you point out errors.",
      "You can't ask for a second Higher-Level Review on the same issue.",
    ],
    sections: [
      {
        heading: "When it fits",
        paragraphs: [
          "Ask for a Higher-Level Review when the evidence is already in your file and you think the decision was wrong. The reviewer decides whether an error or a difference of opinion changes the result.",
          "VA gives two examples: you think it didn't apply the rating criteria correctly, or it didn't get all the records you asked it to get.",
        ],
        bullets: [
          "You are within 1 year of the date on the decision letter for your initial claim or Supplemental Claim",
          "You have no new evidence to send",
          "It isn't a contested claim",
          "You haven't already had a Higher-Level Review or Board Appeal on the same issue",
        ],
        note: "All four have to be true. If you have new evidence, a Supplemental Claim is the better fit.",
        links: [{ label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" }],
        sources: [S.higherLevel, S.choosingReview],
      },
      {
        heading: "Build your list of errors",
        paragraphs: ["The reviewer has your whole file. Your job is to show where to look. Read your decision letter with your records beside it, and write down each point."],
        bullets: [
          "Did VA list all the evidence you sent?",
          "Did it get the records you told it about?",
          "Did it decide every condition you claimed?",
          "Does the letter describe your symptoms the way your records do?",
          "Is the effective date right for when you filed, or when you sent an intent to file?",
        ],
        note: "Keep it to facts already in the file. For each point, give the document and its date.",
        sources: [S.higherLevel, S.choosingReview, S.effectiveDates],
      },
      {
        heading: "The informal conference",
        paragraphs: [
          "An informal conference is a call with the reviewer assigned to your case. You or your representative point out errors of fact or law. It isn't a hearing, it is optional, and you can have only one for each review.",
          "The reviewer calls you or your representative to set a time, or VA may send you a scheduling link by email or text. They make two attempts. If they can't reach you, they decide without the call.",
          "A conference may make the review take longer. VA suggests an alternative: send a written statement with your form that explains the errors.",
        ],
        table: {
          caption: "Conference or written statement?",
          columns: ["Topic", "Informal conference", "Written statement"],
          rows: [
            ["What it is", "One phone call with the reviewer", "A letter sent with your form"],
            ["Effect on time", "May take longer", "VA says it helps it decide faster"],
            ["New evidence", "Not allowed", "Not allowed"],
            ["How to ask", "Step 3 of the online form, or item 16A on the PDF", "Include it when you submit"],
          ],
        },
        sources: [S.higherLevel],
      },
      {
        heading: "How to file",
        paragraphs: ["The form is VA Form 20-0996, Decision Review Request: Higher-Level Review."],
        steps: [
          { title: "Choose how to send it", body: "You can use the online form for a disability compensation claim. For other benefits, file by mail, in person or with a representative." },
          { title: "Use one form per benefit type", body: "Compensation is the most common. You can't mix benefit types on one form." },
          { title: "List every issue", body: "Give each issue you disagree with and the date of VA's decision on it." },
          { title: "Choose the conference, or add a statement", body: "Decide before you send the form." },
          { title: "Send it", body: "For disability compensation: Department of Veterans Affairs, Claims Intake Center, PO Box 4444, Janesville, WI 53547. Other benefits have their own addresses on VA's page. You can also take the form to a VA regional office, unless it is about health care benefits." },
        ],
        sources: [S.higherLevel],
      },
      {
        heading: "How to get a representative",
        paragraphs: [
          "You can ask for a review on your own. An accredited representative can also request it for you and speak at the informal conference. VA doesn't assign you one, so you choose.",
        ],
        steps: [
          { title: "Pick the type", body: "Accredited VSO representatives are always free for VA benefit claims. Accredited attorneys and claims agents can charge fees, so ask about the amount and how it is paid." },
          { title: "Contact them first", body: "Ask whether they can take your case. With a VSO, also ask which organization to name on the form." },
          { title: "Fill out the right form", body: "Use VA Form 21-22 for a VSO, or VA Form 21-22a for an attorney or claims agent. You both sign it." },
          { title: "Send it to VA", body: "Use VA's online tool, upload it through AccessVA, mail it, or take it to a VA regional office." },
        ],
        note: "If you already have a representative, a new appointment replaces them.",
        links: [
          { label: "Find free help", href: "/free-help" },
          { label: "Find a representative in your state", href: "/accredited-representatives" },
        ],
        sources: [S.accredited, S.accreditedFaq, S.higherLevel],
      },
      {
        heading: "Possible results",
        paragraphs: ["VA sends you a new decision letter whatever the result. There are three possible outcomes."],
        bullets: [
          "The reviewer finds the earlier decision was correct",
          "The reviewer disagrees with it and decides in your favor",
          "The reviewer finds that VA didn't help you get evidence you needed. VA calls this a duty-to-assist error. It gathers the missing evidence and decides again",
        ],
        note: "If VA schedules an exam as part of this, be sure to go.",
        sources: [S.higherLevel],
      },
      {
        heading: "How long it takes, and what comes next",
        paragraphs: [
          "VA's goal is an average of 125 days, about 4 to 5 months, for reviews that aren't related to health care.",
          "If you still disagree, you can request a Board Appeal, or file a Supplemental Claim if you now have new and relevant evidence. You have 1 year from the date on the new letter for the appeal.",
        ],
        links: [
          { label: "How a Board Appeal works", href: "/guides/board-appeal" },
          { label: "Compare all three options", href: "/guides/decision-reviews" },
        ],
        sources: [S.higherLevel, S.reviewFaq],
      },
    ],
    faqs: [
      {
        question: "Is an informal conference worth asking for?",
        answer: "It depends on whether explaining the errors out loud helps your case. It is optional, you get only one, and it may slow the review. VA suggests a written statement as a faster way to make the same points.",
      },
      {
        question: "What if I find new evidence after I ask for a Higher-Level Review?",
        answer: "The reviewer can't consider it. If VA hasn't decided yet, you can withdraw the request with a signed letter and file a Supplemental Claim instead.",
      },
      {
        question: "Can my representative join the conference?",
        answer: "Yes. The reviewer can call you or your representative, and either of you can point out the errors. Agree on a time with your representative first.",
      },
      {
        question: "Can I ask for another Higher-Level Review if I lose?",
        answer: "Not on the same issue. Your next options are a Board Appeal, or a Supplemental Claim with new and relevant evidence.",
      },
    ],
    faqSources: [S.afterReviewRequest],
    related: ["decision-reviews", "supplemental-claim", "board-appeal"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-12-28",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "board-appeal",
    kind: "guide",
    title: "VA Board Appeal: the three types explained",
    summary: "Direct Review, Evidence Submission or Hearing: how each Board Appeal works, how long it takes, and what happens after the decision.",
    category: "appeals",
    keyPoints: [
      "A Veterans Law Judge at the Board of Veterans' Appeals reviews your case.",
      "Ask within 1 year of the date on your decision letter, or 60 days for a contested claim.",
      "You choose one of three types. Only two of them accept new evidence, and only one includes a hearing.",
      "The Board's time goals are 1 year, 1.5 years and 2 years, depending on the type.",
    ],
    sections: [
      {
        heading: "When you can appeal to the Board",
        paragraphs: [
          "You can request a Board Appeal after a decision on an initial claim, a Supplemental Claim or a Higher-Level Review. You can't request two in a row for the same claim.",
          "You don't need new evidence, and you don't need to have tried another option first. Think about the time, though. A Supplemental Claim or Higher-Level Review usually takes months, and a Board Appeal can take years.",
        ],
        sources: [S.boardAppeal, S.choosingReview],
      },
      {
        heading: "The three types",
        paragraphs: ["You pick one type on the form. A Veterans Law Judge reviews all three. The difference is what the judge can look at."],
        table: {
          caption: "Types of Board Appeal",
          columns: ["Type", "New evidence", "Hearing", "Board's time goal"],
          rows: [
            ["Direct Review", "No", "No", "365 days (1 year)"],
            ["Evidence Submission", "Yes: with your request, or within 90 days of the date the Board receives it", "No", "550 days (1.5 years)"],
            ["Hearing", "Optional: at the hearing, or within 90 days after it", "Yes", "730 days (2 years)"],
          ],
        },
        note: "These are goals, not promises.",
        sources: [S.boardAppeal],
      },
      {
        heading: "Which type fits you",
        paragraphs: ["The question is what you want the judge to have that isn't already in your file."],
        bullets: [
          "Nothing: the evidence is complete, and you want a judge to read it. Direct Review is the shortest route",
          "Documents: you have records, a medical opinion or statements to add. Choose Evidence Submission",
          "Your own account: you want to explain in person or by video, and answer questions. Choose Hearing",
        ],
        note: "If documents are all you have to add, compare this with a Supplemental Claim. It also accepts new evidence, and VA's goal is 125 days.",
        links: [{ label: "How a Supplemental Claim works", href: "/guides/supplemental-claim" }],
        sources: [S.boardAppeal, S.supplemental],
      },
      {
        heading: "How to request one",
        paragraphs: ["The form is VA Form 10182, Decision Review Request: Board Appeal (Notice of Disagreement)."],
        bullets: [
          "Online at VA.gov",
          "By mail: Board of Veterans' Appeals, PO Box 27063, Washington, D.C. 20038",
          "By fax: 844-678-8979",
          "In person at a VA regional office",
          "With an accredited VSO representative, attorney or claims agent",
        ],
        note: "If the Board agrees to review your case, you get a letter saying it has been added to the docket. The docket is the Board's list of cases to review.",
        sources: [S.boardAppeal],
      },
      {
        heading: "What a hearing is like",
        paragraphs: [
          "A hearing is a conversation with the judge, and usually lasts 30 minutes. You can take part from your own computer or phone, by videoconference at a VA location near you, or in person in Washington, D.C. You pay your own travel for the last one.",
          "The judge asks you to take an oath to tell the truth. You explain why you think you qualify, answer questions, and share any new evidence. Your representative can help you. The hearing is written down and added to your file.",
        ],
        bullets: [
          "The Board schedules hearings in docket order, and mails you a notice at least 30 days before",
          "Bring new evidence to the hearing, or send it within 90 days after. VA asks you not to send it before",
          "If you have nothing more to send, you can waive the 90 days. Ask your representative first",
          "To reschedule, write to the Board at least 2 weeks before and give a good reason. You keep your place in line",
        ],
        sources: [S.boardHearing, S.boardAppeal],
      },
      {
        heading: "Switching types and the waiting period",
        paragraphs: [
          "You can change to a different type of Board Appeal if you haven't sent new evidence or had a hearing, and the Board hasn't decided. You have 1 year from the date on the original VA decision letter, or 60 days from your original Board Appeal request, whichever is later.",
          "The Board waits for that period to end before it sends a decision. If you are sure you won't switch, you can ask it not to wait, on the form or by letter. This doesn't move you up the docket. It only means a finished decision isn't held back.",
        ],
        sources: [S.afterReviewRequest],
      },
      {
        heading: "After the Board decides",
        paragraphs: [
          "Sometimes the Board sends a case back to VA for more evidence or another step. This is called a remand. For decisions dated on or after February 19, 2019, VA then makes a new decision and tells you the result. The case doesn't return to the Board on its own. If you disagree with the new decision, you can ask for a review of it, within the deadline in the letter.",
          "If you disagree with the Board's decision, you have two options.",
        ],
        bullets: [
          "File a Supplemental Claim, if you have new and relevant evidence",
          "Appeal to the U.S. Court of Appeals for Veterans Claims within 120 days from the date on the decision. You file with the Court, not with VA. You can hire an attorney or represent yourself",
        ],
        note: "Put the 120-day date in your calendar when the letter arrives. It is much shorter than the 1-year limits earlier in the process.",
        links: [{ label: "Compare all your review options", href: "/guides/decision-reviews" }],
        sources: [S.reviewFaq, S.afterBoard, S.boardAppeal, S.reviewRules],
      },
    ],
    faqs: [
      {
        question: "Do I have to have a hearing?",
        answer: "No. A Board hearing is always optional. You have one only if you choose the Hearing type.",
      },
      {
        question: "Can I send evidence with a Direct Review?",
        answer: "No. The judge looks only at evidence already in your case. To add evidence, choose Evidence Submission or Hearing.",
      },
      {
        question: "Will I lose my place in line if I reschedule a hearing?",
        answer: "No. VA says you keep the same docket date, and the Board reschedules your hearing for the earliest date possible.",
      },
      {
        question: "Can I get free help with a Board Appeal?",
        answer: "Yes. Accredited VSO representatives are always free. Accredited attorneys and claims agents can also represent you, and can charge fees.",
      },
    ],
    faqSources: [S.accredited],
    related: ["decision-reviews", "supplemental-claim", "higher-level-review"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-12-28",
    updatedOn: "2026-12-30",
  }),
];
