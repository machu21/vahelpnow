/**
 * Builds the "VAHelpNow full guide review" Google Form: every guide in one
 * form, submitted once. It is for veterans and VA-accredited reviewers.
 *
 * To use it: open https://script.google.com, choose New project, replace
 * everything in the editor with this file, save, then choose Run.
 * The links to the finished form appear in the execution log.
 * Each run makes a new form, so run it once.
 */

const PAGES = [
  {
    title: "Disability compensation",
    url: "https://www.vahelpnow.com/benefits/disability-compensation",
    sources: [
      ["VA’s combined ratings table", "https://www.va.gov/disability/about-disability-ratings/"],
      ["VA’s rates", "https://www.va.gov/disability/compensation-rates/veteran-rates/"],
      ["Individual Unemployability", "https://www.va.gov/disability/eligibility/special-claims/unemployability/"],
      ["Dependents", "https://www.va.gov/manage-dependents/"],
    ],
    statements: [
      "The combined values match VA’s combined ratings table: 10 and 10 make 19, 30 and 20 make 44, 50 and 30 make 65, 60 and 40 make 76, 70 and 50 make 85.",
      "The pay table matches VA’s rates for 10%, 30%, 50%, 70% and 100%.",
      "Individual Unemployability needs one condition at 60%, or two or more with one at 40% and a combined 70%. The forms are VA Forms 21-8940 and 21-4192.",
      "The discharge note is fair to someone with an other than honorable discharge, and names the right two routes.",
      "The list of dependents is right, and so is the warning that VA may ask for overpaid money back.",
    ],
    questions: [
      "Bilateral factor. The calculator notes that it leaves this out. The disability compensation page explains combined ratings without mentioning it. Does it need a line?",
    ],
  },
  {
    title: "How to file a claim",
    url: "https://www.vahelpnow.com/guides/how-to-file-a-va-disability-claim",
    sources: [
      ["VA’s filing page", "https://www.va.gov/disability/how-to-file-claim/"],
      ["Evidence", "https://www.va.gov/disability/how-to-file-claim/evidence-needed/"],
      ["VA’s effective date page", "https://www.va.gov/disability/effective-date/"],
      ["VA’s answer", "https://www.va.gov/disability/how-to-file-claim/evidence-needed/fully-developed-claims/"],
    ],
    statements: [
      "The mailing address and both fax numbers match VA’s filing page.",
      "The five claim types are described correctly, and each points to the right evidence.",
      "The example with two filing dates matches VA’s effective date page.",
      "“Choosing the Fully Developed route carries no risk” is a fair way to put VA’s answer.",
    ],
    questions: [
      "The average of 69.5 days is for November 2026, and VA updates it often. Should the page quote it at all?",
      "“Mistakes that cost time” is our own selection. Does it match what you see in practice?",
    ],
  },
  {
    title: "Intent to file",
    url: "https://www.vahelpnow.com/guides/intent-to-file",
    sources: [
      ["VA’s page", "https://www.va.gov/resources/your-intent-to-file-a-va-claim/"],
    ],
    statements: [
      "The table is right about who needs to send a separate form and who doesn’t, per VA’s page.",
      "Survivor (DIC) applications, and Supplemental Claims for benefits other than disability, are not covered by the automatic version.",
      "The section on what an earlier date is worth doesn’t promise back pay.",
    ],
    questions: [
      "More than one intent to file. The intent to file guide says only one can be active at a time, which is how VA’s page puts it. VA also asks for a separate one for each type of benefit. Can a veteran have one active for disability and one for pension at the same time?",
      "“An intent to file can’t move the date to before you had the condition” is our conclusion, not VA’s sentence. Is it right?",
    ],
  },
  {
    title: "Claim exam",
    url: "https://www.vahelpnow.com/guides/va-claim-exam",
    sources: [
      ["VA’s page", "https://www.va.gov/resources/va-claim-exam/"],
    ],
    statements: [
      "The four contractors, phone numbers and caller ID names are current. VA’s page was last updated on August 15, 2025.",
      "The rescheduling rules are right: 48 hours’ notice, once per exam with a contractor, and a new date within 5 days.",
      "The list of good reasons for missing an exam reads as examples, not a full list.",
      "The support note about sensitive exams and the Veterans Crisis Line is worded well.",
    ],
    questions: [
      "What examiners check. The claim exam guide says the examiner “compares what you say with your records.” VA’s page says only that questions may be based on your records. Is our sentence fair, or should it go?",
      "“Describe your condition as it is” is our own advice. Is it what you would tell a veteran?",
    ],
  },
  {
    title: "Rating increase",
    url: "https://www.vahelpnow.com/guides/va-disability-rating-increase",
    sources: [],
    statements: [
      "The 1-year rule for the start date is right, and the example with made-up dates in 2026 and 2027 follows it.",
      "The three combined ratings are right: 40 and 10 make 50%, 40 and 20 make 50%, 40 and 30 make 60%.",
      "The temporary 100% examples are right: more than 21 days in a hospital, at least 1 month of recovery after surgery, or a major joint in a cast.",
    ],
    questions: [
      "Risk of a lower rating. The rating increase guide doesn’t say that VA could lower a rating when it looks at a condition again. Should it warn readers, and in what words?",
      "The guide says VA’s claim pages list no limit on how often you can ask. Is that enough, or is there a practical point to add?",
      "The advice on writing useful statements is our own. Would you change it?",
    ],
  },
  {
    title: "Secondary conditions",
    url: "https://www.vahelpnow.com/guides/secondary-service-connection",
    sources: [
      ["VA’s evidence page", "https://www.va.gov/disability/how-to-file-claim/evidence-needed/"],
    ],
    statements: [
      "The two things to show, and VA’s usual need for medical evidence of the link, match VA’s evidence page.",
      "The exception for amputations and heart conditions is stated correctly.",
      "The example is right: 50% and 20% combine to 60%.",
    ],
    questions: [
      "Secondary conditions made worse. The guide covers only a rated condition that caused a new one. 38 CFR 3.310(b) also covers one that made another condition worse. What should the guide say about that?",
      "The questions to take to a provider are our own. Are they useful, and do they avoid coaching?",
      "The last question asks about filing before the first condition is rated. We send readers to a VSO. Is there a clearer answer?",
    ],
  },
  {
    title: "PACT Act",
    url: "https://www.vahelpnow.com/guides/pact-act",
    sources: [
      ["VA’s burn pit page", "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/specific-environmental-hazards/"],
      ["PACT Act page", "https://www.va.gov/resources/the-pact-act-and-your-va-benefits/"],
      ["VA’s Agent Orange page", "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/agent-orange/"],
      ["VA’s effective date page", "https://www.va.gov/disability/effective-date/"],
    ],
    statements: [
      "The burn pit places and start dates match VA’s burn pit page: 8 countries from September 11, 2001, and 8 from August 2, 1990, plus the waters and border zone.",
      "The burn pit conditions match that page. VA’s PACT Act page also names kidney cancer, which we mention in a note.",
      "The seven Agent Orange places and dates match VA’s Agent Orange page.",
      "The Agent Orange conditions match that page, including the three that must be at least 10% disabling within 1 year of exposure.",
      "The section on start dates after a law change is right. This is the hardest part of the page, so please read it against VA’s effective date page.",
      "“What to do next” is right for each of the four situations, above all for someone VA denied before.",
    ],
    questions: [
      "Diagnosis for presumptive conditions. The disability compensation page says “You only have to meet the service requirements.” The PACT Act guide says you also need a diagnosis. Which wording should both use?",
      "Camp Lejeune and Gulf War illness. The PACT Act guide covers burn pits, Agent Orange and radiation. It doesn’t mention Camp Lejeune water or undiagnosed Gulf War illness. Should it?",
      "The conditions VA added in January 2025 get one sentence. Do they need more?",
    ],
  },
  {
    title: "Disability pay rates",
    url: "https://www.vahelpnow.com/rates/disability-compensation",
    sources: [
      ["VA’s table", "https://www.va.gov/disability/compensation-rates/veteran-rates/"],
    ],
    statements: [
      "Every amount matches VA’s table, effective December 1, 2026. Ours was copied on December 9, 2026.",
      "The added amounts for more children, children in school and a spouse who gets Aid and Attendance match too.",
    ],
    questions: [
      "VA shows $2,383.83 for 80% with one parent, but the pattern in its other 80% rows points to $2,323.83. We show VA’s figure with a caution. Has VA corrected it?",
    ],
  },
  {
    title: "Decision reviews",
    url: "https://www.vahelpnow.com/guides/decision-reviews",
    sources: [
      ["VA’s page on choosing an option", "https://www.va.gov/resources/choosing-a-decision-review-option/"],
    ],
    statements: [
      "The deadlines are right: 1 year for most benefits, 60 days for a contested claim, and 120 days to appeal a Board decision to the Court.",
      "The advice on which option to choose is sound, and doesn’t push readers toward one.",
      "The table of what you can ask for after each decision matches VA’s page on choosing an option.",
      "The rules for switching from one option to another are right.",
      "The sentence on when attorneys and claims agents can charge fees is right and clear enough.",
    ],
    questions: [
      "Clear and unmistakable error. The decision reviews guide says a Supplemental Claim is “the only option left” after 1 year. Should it mention a request to correct a clear and unmistakable error?",
    ],
  },
  {
    title: "Supplemental Claim",
    url: "https://www.vahelpnow.com/guides/supplemental-claim",
    sources: [
      ["VA’s page", "https://www.va.gov/decision-reviews/supplemental-claim/"],
    ],
    statements: [
      "“New” and “relevant” are explained correctly, and the three examples match VA’s page.",
      "The advice to file within 1 year to keep an effective date is right, and says enough for someone on a second or third review.",
      "The two PO boxes are right: 4444 for disability compensation, and 5365 for pension and survivor benefits.",
      "A veteran can ask for a hearing at any time in the process, through Ask VA or by phone.",
    ],
    questions: [
      "The table that matches evidence to VA’s reason for denial is our own summary. Would you change it?",
    ],
  },
  {
    title: "Higher-Level Review",
    url: "https://www.vahelpnow.com/guides/higher-level-review",
    sources: [
      ["VA’s page", "https://www.va.gov/decision-reviews/higher-level-review/"],
    ],
    statements: [
      "The four conditions for asking are complete, per VA’s page.",
      "The conference details are right: one per review, two attempts to call, and no new evidence.",
      "“Step 3 of the online form, or item 16A on the PDF” still matches the current VA Form 20-0996.",
      "The duty-to-assist result is explained correctly.",
    ],
    questions: [
      "The list of errors to look for is our own. Is anything missing that you see often?",
    ],
  },
  {
    title: "Board Appeal",
    url: "https://www.vahelpnow.com/guides/board-appeal",
    sources: [
      ["VA’s page", "https://www.va.gov/decision-reviews/board-appeal/"],
      ["VA’s hearing page", "https://www.va.gov/decision-reviews/board-appeal/veterans-law-judge-hearing/"],
    ],
    statements: [
      "The three types are right, with 90 days to add evidence for two of them.",
      "The address, PO Box 27063, Washington, D.C. 20038, and the fax number, 844-678-8979, match VA’s page.",
      "The hearing details are current. VA’s hearing page was last updated on December 19, 2024.",
      "The waiting period, and the choice to ask the Board not to wait, are explained correctly.",
    ],
    questions: [
      "After a remand. The Board Appeal guide says VA makes the final decision and the case “doesn’t return to the Board.” Should it add that a veteran can ask for a review of that new decision?",
      "The guide gives the Board’s goals of 365, 550 and 730 days, and says they are not promises. If real waits are much longer, should it say so?",
    ],
  },
  {
    title: "Health care",
    url: "https://www.vahelpnow.com/benefits/health-care",
    sources: [
      ["VA’s copay page", "https://www.va.gov/health-care/copay-rates/"],
      ["VA’s page", "https://www.va.gov/health-care/eligibility/priority-groups/"],
    ],
    statements: [
      "The 24-month service rule and its exceptions are right.",
      "The 10 years of enhanced eligibility for some combat veterans is described correctly.",
      "The Medicare section is right, including the warning about a penalty for delaying Part B.",
      "The page is clear about care that is open to people who aren’t enrolled, such as care linked to military sexual trauma.",
    ],
    questions: [
      "The copays are VA’s rates effective January 1, 2026. Has VA published 2027 rates yet?",
      "The priority group table is shortened. Is any group misleading in its short form? VA’s page was last updated on April 3, 2024.",
    ],
  },
  {
    title: "GI Bill",
    url: "https://www.vahelpnow.com/benefits/gi-bill",
    sources: [
      ["VA’s rates", "https://www.va.gov/education/benefit-rates/post-9-11-gi-bill-rates/"],
      ["Transfer rules", "https://www.va.gov/education/transfer-post-9-11-gi-bill-benefits/"],
    ],
    statements: [
      "The amounts match VA’s rates for August 1, 2026 to July 31, 2027.",
      "The housing example is right: 9 of 12 credits rounds to 80%, and $2,000 becomes $1,280 for someone at the 80% level.",
      "The part about using two programs, and the Rudisill and Perkins decisions, is right.",
      "The transfer rules are right, including the Purple Heart exception and the age limits for children.",
      "The Montgomery GI Bill row is fair to people outside the main category.",
    ],
    questions: [
      "VA publishes only the 100% private school cap, $30,908.34. We worked out the 50% to 90% rows. Is it right to show them this way?",
    ],
  },
  {
    title: "Home loans",
    url: "https://www.vahelpnow.com/benefits/home-loans",
    sources: [
      ["VA’s eligibility page", "https://www.va.gov/housing-assistance/home-loans/eligibility/"],
      ["Funding fee", "https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/"],
      ["VA’s page", "https://www.va.gov/housing-assistance/home-loans/loan-limits/"],
    ],
    statements: [
      "The minimum service table matches VA’s eligibility page, above all the Guard and Reserve rows.",
      "The funding fee percentages are current. The dollar amounts for a $300,000 home are our own math.",
      "The list of people who don’t pay the funding fee is complete.",
      "The entitlement example, from $50,000 in use to a $700,000 loan, matches VA’s page.",
      "The buying steps are in a sensible order, and nothing in them is lending advice.",
    ],
    questions: [],
  },
  {
    title: "Pension",
    url: "https://www.vahelpnow.com/benefits/pension",
    sources: [
      ["VA’s pension rates", "https://www.va.gov/pension/veterans-pension-rates/"],
      ["VA’s list", "https://www.va.gov/pension/eligibility/"],
    ],
    statements: [
      "The yearly limits and the $169,593 net worth limit match VA’s pension rates, effective December 1, 2026.",
      "Our own example is right: income of $12,000 and $3,903 in medical bills leaves a pension of $9,069 a year.",
      "The wartime periods match VA’s list, including the two sets of Vietnam dates.",
      "The 3-year look-back and the penalty of up to 5 years are right. The warning about people who offer to move assets is our own.",
    ],
    questions: [
      "The service table’s last row, for officers who started after October 16, 1981, is hard to follow. How would you say it?",
      "Aid and Attendance is explained only as an addition to a pension. Should the page say more to veterans who get disability compensation?",
    ],
  },
];

// The first half ends here, so that two reviewers can share the work.
const FIRST_HALF = 8;

function createFullReviewForm() {
  const total = PAGES.length;
  const form = FormApp.create("VAHelpNow full guide review");
  form
    .setDescription(
      "Thank you for checking these guides. VAHelpNow (vahelpnow.com) is an independent website that explains VA benefits in plain English. It isn’t affiliated with VA.\n\n" +
        "The guides were drafted with AI assistance from VA.gov pages. We need you to catch what is wrong or missing: rules that have changed, common exceptions we left out, anything that sounds like a promise, advice you wouldn’t give a veteran, and wording that makes the site look like part of VA.\n\n" +
        "HOW IT WORKS\n" +
        "1. Fill in your details on this page.\n" +
        "2. Go through the guides one page at a time. If you skip a guide, choose “I didn’t review this one”.\n" +
        "3. Submit once, at the end.\n\n" +
        "TO KEEP YOUR PROGRESS\n" +
        "Sign in to a Google account before you start. Google then saves your answers as a draft for 30 days, so you can stop and come back. If you aren’t signed in, keep this page open until you submit.\n\n" +
        "Please don’t include any veteran’s name or personal information."
    )
    .setProgressBar(true)
    .setAllowResponseEdits(true)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage("Your review is saved. Thank you for your help. To change an answer, choose “Edit your response”.");

  // First page: the reviewer's details. Only these are ever published.
  form
    .addTextItem()
    .setTitle("Your name, as it should appear on the site")
    .setHelpText("Guides you approve will show “Reviewed by [name], [credential], on [date]”. Fill in only what you agree to have published.")
    .setRequired(true);
  form.addTextItem().setTitle("Credential").setHelpText("For example: VA-accredited claims agent, VSO service officer, or U.S. Army veteran.").setRequired(true);
  form.addTextItem().setTitle("Link or number that lets readers check your accreditation").setHelpText("Leave blank if you aren’t accredited.");
  form.addParagraphTextItem().setTitle("Short bio, 2 or 3 sentences").setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle("Do you agree to your name, credential, bio and review dates being published on vahelpnow.com?")
    .setChoiceValues(["Yes", "No"])
    .setRequired(true);
  const start = form
    .addMultipleChoiceItem()
    .setTitle("Which guides will you review?")
    .setHelpText("If two people are sharing the work, one takes the first half and the other takes the second half.")
    .setRequired(true);

  // One page per guide, in order. Each page leads to the next one.
  let halfway = null;
  const guidePages = PAGES.map((page, i) => {
    const compare = page.sources.length ? "\n\nVA pages to compare:\n" + page.sources.map((s) => s[0] + ": " + s[1]).join("\n") : "";
    const breakItem = form
      .addPageBreakItem()
      .setTitle(i + 1 + " of " + total + ": " + page.title)
      .setHelpText("Read this page first: " + page.url + (page.url.includes("/rates/") ? "" : "\nThe note under its title should say it was updated on December 27, 2026 or later.") + "\n\nEach section of a guide also lists the VA pages it came from." + compare);
    form
      .addCheckboxItem()
      .setTitle("Tick each statement you checked and found right (" + page.title + ")")
      .setHelpText("Leave a box empty if the statement is wrong or you couldn’t check it, and explain at the bottom of this page.")
      .setChoiceValues(page.statements);
    page.questions.forEach((question) => form.addParagraphTextItem().setTitle(question));
    form
      .addMultipleChoiceItem()
      .setTitle("Your decision: " + page.title)
      .setHelpText("Choose “Approved” only if you’re happy for your name and review date to appear on this page.")
      .setChoiceValues(["Approved", "Approve after the fixes below", "Not approved", "I didn’t review this one"])
      .setRequired(true);
    form
      .addParagraphTextItem()
      .setTitle("What is wrong or missing? (" + page.title + ")")
      .setHelpText("For each problem, give the sentence, the correction, and the VA page or regulation that supports it.");
    if (i === FIRST_HALF - 1) halfway = form.addMultipleChoiceItem().setTitle("You’re halfway. What would you like to do next?").setRequired(true);
    return breakItem;
  });

  const range = (from, to) => PAGES.slice(from, to).map((page) => page.title).join(", ");
  start.setChoices([
    start.createChoice("All " + total + " pages", guidePages[0]),
    start.createChoice("First half: " + range(0, FIRST_HALF), guidePages[0]),
    start.createChoice("Second half: " + range(FIRST_HALF, total), guidePages[FIRST_HALF]),
  ]);
  halfway.setChoices([
    halfway.createChoice("Submit now (I’m reviewing the first half only)", FormApp.PageNavigationType.SUBMIT),
    halfway.createChoice("Continue to the second half", guidePages[FIRST_HALF]),
  ]);

  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);

  Logger.log("Link for the reviewer: " + form.getPublishedUrl());
  Logger.log("Link for you, to edit the form and read answers: " + form.getEditUrl());
  Logger.log("BEFORE YOU SEND IT: open the edit link, choose Published, then Manage, and set General access to Anyone with the link. Then open the other link in a private window. It must open without asking for a sign-in.");
}
