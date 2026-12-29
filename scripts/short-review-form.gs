/**
 * Builds the "VAHelpNow guide review (short)" Google Form: two questions per
 * guide, in two parts of 8 pages so that two reviewers can share the work.
 * It is for veterans and VA-accredited reviewers.
 *
 * To use it: open https://script.google.com, choose New project, replace
 * everything in the editor with this file, save, then choose Run.
 * The links to the finished form appear in the execution log.
 * Each run makes a new form, so run it once.
 */

const PART_1 = [
  ["Disability compensation", "https://www.vahelpnow.com/benefits/disability-compensation"],
  ["How to file a claim", "https://www.vahelpnow.com/guides/how-to-file-a-va-disability-claim"],
  ["Intent to file", "https://www.vahelpnow.com/guides/intent-to-file"],
  ["Claim exam", "https://www.vahelpnow.com/guides/va-claim-exam"],
  ["Rating increase", "https://www.vahelpnow.com/guides/va-disability-rating-increase"],
  ["Secondary conditions", "https://www.vahelpnow.com/guides/secondary-service-connection"],
  ["PACT Act", "https://www.vahelpnow.com/guides/pact-act"],
  ["Disability pay rates", "https://www.vahelpnow.com/rates/disability-compensation"],
];

const PART_2 = [
  ["Decision reviews", "https://www.vahelpnow.com/guides/decision-reviews"],
  ["Supplemental Claim", "https://www.vahelpnow.com/guides/supplemental-claim"],
  ["Higher-Level Review", "https://www.vahelpnow.com/guides/higher-level-review"],
  ["Board Appeal", "https://www.vahelpnow.com/guides/board-appeal"],
  ["Health care", "https://www.vahelpnow.com/benefits/health-care"],
  ["GI Bill", "https://www.vahelpnow.com/benefits/gi-bill"],
  ["Home loans", "https://www.vahelpnow.com/benefits/home-loans"],
  ["Pension", "https://www.vahelpnow.com/benefits/pension"],
];

function createShortReviewForm() {
  const form = FormApp.create("VAHelpNow guide review (short)");
  form
    .setDescription(
      "Thank you for helping. VAHelpNow (vahelpnow.com) is an independent website that explains VA benefits in plain English. It isn’t part of VA. The guides were written with AI help from VA.gov pages, so we need a person who knows VA benefits to check them.\n\n" +
        "Read each guide, then answer two questions about it: do you approve it, and what should we fix?\n\n" +
        "Sign in to Google first and your answers are saved as you go, so you can stop and come back within 30 days.\n\n" +
        "Please don’t include any veteran’s personal information."
    )
    .setProgressBar(true)
    .setAllowResponseEdits(true)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage("Your review is saved. Thank you for your help.");

  form.addTextItem().setTitle("Your name").setRequired(true);
  form.addTextItem().setTitle("Your background").setHelpText("For example: U.S. Army veteran, or VA-accredited claims agent.").setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle("May we show your name and background on the guides you approve?")
    .setChoiceValues(["Yes", "No"])
    .setRequired(true);
  const part = form.addMultipleChoiceItem().setTitle("Which part are you reviewing?").setRequired(true);

  // One page per guide, with the same two questions.
  const addPages = (guides) =>
    guides.map(([title, url], i) => {
      const breakItem = form
        .addPageBreakItem()
        .setTitle(i + 1 + " of " + guides.length + ": " + title)
        .setHelpText("Read this first: " + url);
      form
        .addMultipleChoiceItem()
        .setTitle("Do you approve this guide? (" + title + ")")
        .setHelpText("Approve it only if you read it and checked it against the VA pages it links to.")
        .setChoiceValues(["Yes", "Yes, after you fix what I write below", "No", "I didn’t read this one"])
        .setRequired(true);
      form.addParagraphTextItem().setTitle("What is wrong, missing or confusing? (" + title + ")").setHelpText("Leave this blank if there’s nothing to fix.");
      return breakItem;
    });
  const part1 = addPages(PART_1);
  const part2 = addPages(PART_2);

  // A page break's setGoToPage() decides where the page BEFORE it leads, so part 1 ends here.
  part2[0].setGoToPage(FormApp.PageNavigationType.SUBMIT);

  const names = (guides) => guides.map((guide) => guide[0]).join(", ");
  part.setChoices([part.createChoice("Part 1: " + names(PART_1), part1[0]), part.createChoice("Part 2: " + names(PART_2), part2[0])]);

  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);

  Logger.log("Link for the reviewers: " + form.getPublishedUrl());
  Logger.log("Link for you, to edit the form and read answers: " + form.getEditUrl());
  Logger.log("BEFORE YOU SEND IT: open the edit link, choose Published, then Manage, and set General access to Anyone with the link. Then open the other link in a private window. It must open without asking for a sign-in.");
}
