/**
 * Builds the "VAHelpNow reader feedback" Google Form, for people who are not
 * veterans or VA-accredited. It asks what is unclear. It does not ask anyone to
 * approve a guide: approvals come only from scripts/reviewer-form.gs.
 *
 * To use it: open https://script.google.com, choose New project, replace
 * everything in the editor with this file, save, then choose Run.
 * The links to the finished form appear in the execution log.
 * Each run makes a new form, so run it once.
 */

const GUIDES = [
  { title: "How to file a VA disability claim", url: "https://www.vahelpnow.com/guides/how-to-file-a-va-disability-claim" },
  { title: "VA disability compensation, explained", url: "https://www.vahelpnow.com/benefits/disability-compensation" },
  { title: "VA health care: who can get it", url: "https://www.vahelpnow.com/benefits/health-care" },
  { title: "GI Bill benefits: which one fits you", url: "https://www.vahelpnow.com/benefits/gi-bill" },
  { title: "VA home loans: how they work", url: "https://www.vahelpnow.com/benefits/home-loans" },
  { title: "VA pension and Aid and Attendance", url: "https://www.vahelpnow.com/benefits/pension" },
  { title: "The PACT Act: burn pits, Agent Orange and claims", url: "https://www.vahelpnow.com/guides/pact-act" },
  { title: "Intent to file: protect your start date", url: "https://www.vahelpnow.com/guides/intent-to-file" },
  { title: "Your VA claim exam (C&P exam)", url: "https://www.vahelpnow.com/guides/va-claim-exam" },
  { title: "How to ask for a VA disability rating increase", url: "https://www.vahelpnow.com/guides/va-disability-rating-increase" },
  { title: "VA secondary conditions: how these claims work", url: "https://www.vahelpnow.com/guides/secondary-service-connection" },
  { title: "Disagree with a VA decision? Your review options", url: "https://www.vahelpnow.com/guides/decision-reviews" },
  { title: "VA Supplemental Claim: reopen a decision", url: "https://www.vahelpnow.com/guides/supplemental-claim" },
  { title: "VA Higher-Level Review: when VA got it wrong", url: "https://www.vahelpnow.com/guides/higher-level-review" },
  { title: "VA Board Appeal: the three types explained", url: "https://www.vahelpnow.com/guides/board-appeal" },
];

function createReaderForm() {
  const form = FormApp.create("VAHelpNow reader feedback");
  form
    .setDescription(
      "Thank you for helping. VAHelpNow (vahelpnow.com) is an independent website that explains VA benefits in plain English. It isn’t part of VA or the government.\n\n" +
        "Pick one guide, read it, then answer five short questions. It takes about 15 minutes. You don’t need to know anything about VA benefits: if something confuses you, that’s what we need to hear.\n\n" +
        "The guides are drafts that an expert hasn’t checked yet, so please don’t use them to make a decision about benefits.\n\n" +
        "We don’t ask for your name, and we won’t publish your answers. Please don’t include names, health details or claim details, yours or anyone else’s.\n\n" +
        "Nobody watches this form for emergencies. If you’re worried about a veteran, or you are one and need support, dial 988 then press 1 to reach the Veterans Crisis Line."
    )
    .setCollectEmail(false)
    .setProgressBar(false)
    .setShowLinkToRespondAgain(true)
    .setConfirmationMessage("Thank you, that helps. To give feedback on another guide, choose “Submit another response”.");

  form
    .addMultipleChoiceItem()
    .setTitle("Which describes you best?")
    .setChoiceValues(["Family member or caregiver of a veteran", "Veteran or service member", "Neither", "Prefer not to say"])
    .setRequired(true);
  const picker = form
    .addListItem()
    .setTitle("Which guide will you read?")
    .setHelpText("Pick any one. If you’re not sure, choose the first.")
    .setRequired(true);

  // One page per guide, holding only its link.
  const guidePages = GUIDES.map((guide) =>
    form
      .addPageBreakItem()
      .setTitle(guide.title)
      .setHelpText("Open this guide and read it: " + guide.url + "\n\nKeep this form open. When you finish reading, come back and choose Next.")
  );

  // Every guide page leads here.
  const questionsPage = form
    .addPageBreakItem()
    .setTitle("Your feedback")
    .setHelpText("There are no wrong answers. Short notes are fine.");
  form
    .addMultipleChoiceItem()
    .setTitle("How easy was the guide to read?")
    .setChoiceValues(["Easy all the way through", "Mostly easy", "Hard in places", "Hard all the way through"])
    .setRequired(true);
  form
    .addParagraphTextItem()
    .setTitle("Which words or sections were confusing?")
    .setHelpText("Copy the words from the guide if you can. If nothing was confusing, write “none”.")
    .setRequired(true);
  form
    .addParagraphTextItem()
    .setTitle("If this guide applied to someone in your family, what should they do first?")
    .setHelpText("Answer from what you just read, without looking back. This shows us whether the guide is clear.")
    .setRequired(true);
  form.addParagraphTextItem().setTitle("What did you still want to know after reading it?");
  form
    .addParagraphTextItem()
    .setTitle("Did anything make the site look like an official government website? If so, what?")
    .setHelpText("It isn’t one, and we want that to be obvious.");

  // A page break's setGoToPage() decides where the page BEFORE it leads.
  guidePages.slice(1).forEach((breakItem) => breakItem.setGoToPage(questionsPage));

  picker.setChoices(GUIDES.map((guide, i) => picker.createChoice(guide.title, guidePages[i])));

  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);

  Logger.log("Link for readers: " + form.getPublishedUrl());
  Logger.log("Link for you, to edit the form and read answers: " + form.getEditUrl());
  Logger.log("BEFORE YOU SEND IT: open the edit link, choose Published, then Manage, and set General access to Anyone with the link. Then open the other link in a private window. It must open without asking for a sign-in.");
}
