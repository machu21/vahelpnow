import { CURRENT_RATES } from "@/content/rates/current";
import type { DependentRating } from "@/content/rates/types";
import { CRISIS_LINE } from "@/content/site";
import { formatUsd } from "@/services/va-math";
import { defineGuide, DRAFT, reviewedBy } from "./define";
import { SOURCES as S } from "./sources";

/** One row of the pay table: alone, with a spouse, with a spouse and one child under 18. */
const payRow = (rating: DependentRating) => {
  const { alone, spouse, child_spouse } = CURRENT_RATES.byStatus[rating];
  return [`${rating}%`, formatUsd(alone), formatUsd(spouse), formatUsd(child_spouse)];
};
const lowPay = formatUsd(CURRENT_RATES.lowRatings[10]);

/** Benefit hubs, served at /benefits/[slug]. Each needs a line in HUB_FACTS (src/content/home.ts). */
export const BENEFIT_HUBS = [
  defineGuide({
    slug: "disability-compensation",
    kind: "benefit",
    title: "VA disability compensation, explained",
    summary: "Who qualifies for VA disability compensation, how ratings are set and combined, what each rating pays, and how to start a claim.",
    category: "disability",
    image: "hubDisability",
    keyPoints: [
      "It is a tax-free monthly payment for an illness or injury that service caused or made worse.",
      "VA rates each condition, then combines the ratings. It doesn't add them together.",
      "At a combined rating of 30% or higher, VA pays more if you have dependents.",
      "You can claim years after you leave the service. There is no time limit.",
      "Accredited VSO representatives help you claim for free.",
    ],
    sections: [
      {
        heading: "Who qualifies",
        paragraphs: [
          "You may qualify if you have a current condition that affects your mind or body, and you served on active duty, active duty for training or inactive duty training. At least one of these must also be true.",
        ],
        bullets: [
          "You got sick or injured while serving, and can link your condition to it",
          "You had a condition before you joined, and service made it worse",
          "You have a condition related to your active-duty service that didn't appear until after you left",
        ],
        note: "If you received an other than honorable, bad conduct or dishonorable discharge, you may not be eligible. VA describes two ways to try to qualify: apply for a discharge upgrade, or ask for a VA Character of Discharge review.",
        sources: [S.eligibility],
      },
      {
        heading: "Conditions VA covers",
        paragraphs: [
          "Both physical and mental health conditions count. VA's examples include chronic back pain with a diagnosed back disability, breathing problems from a lung condition, severe hearing loss, loss of range of motion, scar tissue, ulcers, anxiety, depression, posttraumatic stress disorder (PTSD), traumatic brain injury, conditions related to military sexual trauma, and cancers caused by toxic exposure.",
          "For presumptive conditions, VA assumes that service was the cause. You still need medical evidence of the condition, and you have to meet the service requirements, but you don't have to prove the link. There are three groups.",
        ],
        bullets: [
          "Certain chronic illnesses that appear within 1 year after discharge, such as high blood pressure, arthritis, diabetes or peptic ulcers",
          "Illnesses caused by toxic chemicals or other hazardous materials, such as burn pits or Agent Orange",
          "Illnesses caused by time as a prisoner of war",
        ],
        links: [{ label: "The PACT Act and presumptive conditions", href: "/guides/pact-act" }],
        sources: [S.eligibility, S.firstYear, S.burnPits],
      },
      {
        heading: "How VA sets a rating",
        paragraphs: [
          "A rating is a percentage. It shows how much the condition reduces your overall health and ability to function. VA bases it on the evidence you send, the results of a claim exam if it asks for one, and information from other sources, such as federal agencies.",
          "If you had the condition before service, VA pays for the part that service added. VA's example is a condition that was 10% disabling when you joined and 20% after. The level of aggravation is 10%.",
        ],
        links: [{ label: "What to expect at a claim exam", href: "/guides/va-claim-exam" }],
        sources: [S.ratings],
      },
      {
        heading: "How ratings combine",
        paragraphs: [
          "If you have more than one rating, VA uses a method it calls the whole person theory. Each rating applies only to the part of you that isn't already rated, because a person can't be more than 100% disabled.",
        ],
        steps: [
          { title: "Put the ratings in order", body: "Start with the highest. For VA's example of 50%, 30% and 10%, the order is 50, 30, 10." },
          { title: "Combine the first two", body: "50% leaves 50% of you unrated. 30% of that is 15, so 50 and 30 make 65." },
          { title: "Combine the next one", body: "65 leaves 35. 10% of that is 3.5, and VA's table gives 69." },
          { title: "Round once, at the end", body: "Values ending in 1 to 4 round down, and 5 to 9 round up. 69 becomes a 70% combined rating." },
        ],
        table: {
          caption: "How far combined ratings fall below a simple total, from VA's combined ratings table",
          columns: ["Your ratings", "Added up", "VA's combined value", "Combined rating"],
          rows: [
            ["10% and 10%", "20", "19", "20%"],
            ["30% and 20%", "50", "44", "40%"],
            ["50% and 30%", "80", "65", "70%"],
            ["60% and 40%", "100", "76", "80%"],
            ["70% and 50%", "120", "85", "90%"],
          ],
        },
        note: "There is an extra step if you have compensable ratings in both arms, both legs or paired muscles. VA combines those first and adds 10% of that value, then combines the rest. This is the bilateral factor. VA leaves it out if that gives you a better result. Our calculator doesn't include it, so your real rating could be higher.",
        links: [{ label: "Work out your own combined rating", href: "/tools/va-disability-calculator" }],
        sources: [S.ratings, S.bilateral],
      },
      {
        heading: "What it pays",
        paragraphs: [
          "Your combined rating and your dependents set the payment. The rates VA publishes today took effect on December 1, 2026. This table shows a few of them.",
        ],
        table: {
          caption: "Monthly payment by combined rating and family, at the current rates",
          columns: ["Combined rating", "Veteran alone", "With a spouse", "With a spouse and 1 child under 18"],
          rows: [["10%", lowPay, lowPay, lowPay], ...([30, 50, 70, 100] as const).map(payRow)],
        },
        note: "At 10% and 20%, the amount is the same with or without dependents. A 0% rating means VA has connected the condition to your service, but VA's payment table starts at 10%.",
        links: [{ label: "Every rating and household", href: "/rates/disability-compensation" }],
        sources: [S.rates, S.afterRating],
      },
      {
        heading: "Who counts as a dependent",
        paragraphs: ["You may get a higher payment at a combined rating of at least 30% if you have any of these."],
        bullets: [
          "A spouse",
          "A child under 18",
          "A child between 18 and 23 who attends school",
          "A child over 18 who became permanently unable to support themselves before turning 18",
          "A dependent parent",
        ],
        note: "Tell VA right away when your family changes, such as a divorce or a child leaving school. If VA keeps paying the higher amount, you may have to pay it back.",
        sources: [S.eligibility, S.dependents],
      },
      {
        heading: "When payments start",
        paragraphs: [
          "Your effective date is the day your benefits can start. It is usually the date VA gets your claim, or the date your condition began, whichever is later. If VA gets your claim within 1 year of the day you left active service, it can be as early as the day after you separated.",
          "VA sets no time limit on claims filed after service, but waiting can mean a later start date.",
          "If your decision letter shows a rating of at least 10%, VA says your first payment comes within 15 days.",
        ],
        links: [{ label: "Protect your start date with an intent to file", href: "/guides/intent-to-file" }],
        sources: [S.effectiveDates, S.claimTypes, S.afterRating],
      },
      {
        heading: "If you can't work",
        paragraphs: [
          "Individual Unemployability pays at the 100% rate when service-connected conditions keep you from holding a steady job that supports you. Your rating itself stays the same.",
          "You usually need one condition rated at 60% or more, or two or more conditions with one at 40% or more and a combined rating of at least 70%. VA may accept a lower rating in certain cases, such as frequent hospital stays. You need two forms: VA Form 21-8940, the application, and VA Form 21-4192, which asks for employment information.",
        ],
        sources: [S.unemployability],
      },
      {
        heading: "How to start",
        paragraphs: ["You can file on your own or with free help. These guides follow the order most people need them."],
        steps: [
          { title: "Get help if you want it", body: "An accredited VSO representative can work with you from the first form, at no cost." },
          { title: "Set your date and gather evidence", body: "Start the online form, or send an intent to file if you use paper. You then have 1 year to finish." },
          { title: "File the claim", body: "Use VA Form 21-526EZ, online, by mail, by fax or in person." },
          { title: "Go to any exam, then read your letter", body: "If you disagree with the decision, you have three ways to ask for a review." },
        ],
        links: [
          { label: "How to file a VA disability claim", href: "/guides/how-to-file-a-va-disability-claim" },
          { label: "Find free help", href: "/free-help" },
          { label: "Your options if you disagree", href: "/guides/decision-reviews" },
        ],
        sources: [S.howToFile, S.accredited, S.intentToFile, S.decisionReviews],
      },
    ],
    faqs: [
      {
        question: "Do I need to pay someone to file my claim?",
        answer: "No. Accredited Veterans Service Organization representatives help with VA claims for free. VA says accredited attorneys and claims agents can charge fees.",
      },
      {
        question: "Why is my combined rating lower than my ratings added up?",
        answer: "VA combines ratings instead of adding them, using a method it calls the whole person theory. Each rating applies only to the part of you not already rated, then the result is rounded to the nearest 10.",
      },
      {
        question: "Is VA disability compensation taxed?",
        answer: "No. VA describes disability compensation as a tax-free monthly payment.",
      },
      {
        question: "Can I get disability compensation and a VA pension?",
        answer: "Not at the same time. If you are eligible for both, VA pays whichever is greater.",
      },
      {
        question: "Does my income affect disability compensation?",
        answer: "No. VA bases it on the type and severity of your disability, not on your income or net worth. A VA pension is different: that one depends on both.",
      },
    ],
    faqSources: [S.pensionOrCompensation, S.disability],
    related: ["how-to-file-a-va-disability-claim", "intent-to-file", "va-claim-exam", "va-disability-rating-increase", "health-care"],
    ...DRAFT,
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "health-care",
    kind: "benefit",
    title: "VA health care: who can get it",
    summary: "Who can enroll in VA health care, how the PACT Act widened it, what priority groups and copays mean, and how to apply.",
    category: "health-care",
    image: "hubHealth",
    keyPoints: [
      "You may be eligible if you served on active duty and didn't receive a dishonorable discharge.",
      "You don't need a disability rating to apply.",
      "If you were exposed to toxins or other hazards in service, at home or abroad, you may be able to enroll now.",
      "Your priority group affects how soon you are enrolled and what you pay.",
      "VA usually decides an application in less than 1 week.",
    ],
    sections: [
      {
        heading: "Basic eligibility",
        paragraphs: [
          "You may be eligible if you served in the active military, naval or air service and didn't receive a dishonorable discharge. How long you must have served depends on when you joined.",
        ],
        table: {
          caption: "Minimum service for VA health care",
          columns: ["When or how you served", "What VA requires"],
          rows: [
            ["You enlisted after September 7, 1980, or entered active duty after October 16, 1981", "24 continuous months, or the full period you were called up for"],
            ["You served before September 7, 1980", "The 24-month rule may not apply"],
            ["You were discharged for a disability that service caused or made worse, or for hardship or an early out", "The 24-month rule may not apply"],
            ["Reserve or National Guard", "Called to active duty by a federal order, and completed the full period. Active duty for training alone doesn't qualify"],
          ],
        },
        note: "If you received an other than honorable, bad conduct or dishonorable discharge, you may still have options. VA describes two: a discharge upgrade, and a Character of Discharge review.",
        sources: [S.healthEligibility],
      },
      {
        heading: "What the PACT Act changed",
        paragraphs: [
          "The PACT Act expanded care for veterans exposed to burn pits, Agent Orange and other toxic substances. If you meet the basic service and discharge requirements, VA says you are eligible if you were exposed to toxins or other hazards while serving, at home or abroad.",
          "That includes all veterans who served in the Vietnam War, the Gulf War, Iraq, Afghanistan or any other combat zone after 9/11. You don't have to apply for disability benefits first.",
        ],
        links: [{ label: "Places, dates and conditions under the PACT Act", href: "/guides/pact-act" }],
        sources: [S.healthEligibility, S.pact],
      },
      {
        heading: "Priority groups",
        paragraphs: [
          "When you enroll, VA puts you in one of eight priority groups, based on your service, disability rating, income and other benefits. If you fit more than one, you get the highest. The group can affect how soon you are enrolled and what you pay.",
        ],
        table: {
          caption: "VA priority groups, shortened from VA's list",
          columns: ["Group", "You may be placed here if"],
          rows: [
            ["1", "Your rating is 50% or higher, VA has found you can't work because of a service-connected disability, or you received the Medal of Honor"],
            ["2", "Your rating is 30% or 40%"],
            ["3", "Your rating is 10% or 20%, you are a former POW, you received a Purple Heart, or you were discharged for a disability that service caused or made worse"],
            ["4", "You get Aid and Attendance or Housebound benefits, or VA has found you catastrophically disabled"],
            ["5", "Your income is below VA's adjusted limits and you have no compensable rating, you get a VA pension, or you qualify for Medicaid"],
            ["6", "You were exposed to toxins or other hazards in service, or you are a recent combat veteran, among other reasons"],
            ["7", "Your household income is below the adjusted limit for where you live, and you agree to pay copays"],
            ["8", "Your household income is above VA's limits, and you agree to pay copays. Some veterans in this group can't enroll"],
          ],
        },
        note: "If you served in combat after November 11, 1998 and left active duty on or after October 1, 2013, you may get 10 years of enhanced eligibility from your discharge. VA recommends applying right away. Your group can change later if your income or rating changes.",
        sources: [S.healthPriority, S.healthEligibility],
      },
      {
        heading: "What it costs",
        paragraphs: [
          "Some veterans pay nothing. If you have a service-connected rating of 10% or higher, you don't pay copays for outpatient or inpatient care. In priority group 1, you don't pay for medications either.",
          "Others may pay a copay for care that isn't related to service. These are some of VA's rates effective January 1, 2027. They are the same as in 2026.",
        ],
        table: {
          caption: "Selected VA copays, effective January 1, 2027, for veterans who have to pay them",
          columns: ["Care", "Copay"],
          rows: [
            ["Primary care visit", "$15"],
            ["Specialty care visit, or a specialty test such as an MRI", "$50"],
            ["X-rays, lab tests, screenings and immunizations", "$0"],
            ["Medications, 30-day supply", "$0, $5, $8 or $11, depending on the medicine"],
            ["Urgent care", "$0 or $30 a visit, depending on your priority group and how many visits you have had"],
          ],
        },
        note: "Medication copays stop for the year once you have been charged $700. Your first 3 outpatient mental health visits in a calendar year may have no copay, for visits through December 29, 2027. Hospital stays have their own rates for groups 7 and 8.",
        sources: [S.healthCopays],
      },
      {
        heading: "What is covered",
        paragraphs: ["VA says enrolled veterans get the services they need to get and stay healthy. A few points come up often."],
        bullets: [
          "Mental health care, including counseling, therapy and care for PTSD, depression and substance use. You can use some services even if you aren't enrolled",
          "Prescriptions, which you can refill online, by phone or by mail",
          "Routine eye exams and preventive vision tests. Glasses are covered only in some cases",
          "Dental care, only in certain cases",
          "Care from a non-VA provider in VA's network, if you are eligible and VA can't provide the care nearby or quickly enough",
        ],
        note: `Care for PTSD, other mental health problems and conditions linked to military sexual trauma may be open to you even if you don't qualify for VA health care. If you are in crisis, contact the ${CRISIS_LINE.name} at any hour. ${CRISIS_LINE.call}.`,
        sources: [S.healthBenefits, S.healthEligibility],
      },
      {
        heading: "How to apply",
        paragraphs: ["The form is VA Form 10-10EZ, Application for Health Benefits. Gather these details first."],
        bullets: [
          "Social Security numbers for you, your spouse and any dependents",
          "Your DD214 or other separation papers, and details of any toxic exposure",
          "Insurance cards for any other coverage, including Medicare",
          "Last year's gross household income and deductible expenses. You don't have to give these, but VA needs them if you don't qualify another way",
        ],
        table: {
          caption: "Ways to apply",
          columns: ["Method", "Details"],
          rows: [
            ["Online", "At VA.gov"],
            ["Phone", "877-222-8387 (TTY: 711), Monday through Friday, 8:00 a.m. to 8:00 p.m. ET"],
            ["Mail", "Health Eligibility Center, PO Box 5207, Janesville, WI 53547-5207"],
            ["In person", "Any VA medical center or clinic. Bring the signed form"],
            ["With help", "An accredited VSO representative, attorney or claims agent"],
          ],
        },
        sources: [S.healthApply],
      },
      {
        heading: "After you apply",
        paragraphs: [
          "VA usually decides in less than 1 week, and tells you by letter. If more than a week passes, don't apply again. Call 877-222-8387.",
          "If you are approved, VA calls to welcome you and can set up your first appointment. It also mails you a handbook that shows your priority group, your benefits and any copays. You can then request a Veteran Health Identification Card, which you use to check in.",
          "If you are turned down, the letter gives the reason and explains how to ask for a decision review.",
        ],
        links: [{ label: "Your options if you disagree with VA", href: "/guides/decision-reviews" }],
        sources: [S.healthAfterApplying, S.healthApply],
      },
      {
        heading: "Medicare and other insurance",
        paragraphs: [
          "Having other health insurance doesn't affect the VA care you can get. That includes Medicare, Medicaid and private plans.",
          "VA encourages you to sign up for Medicare as soon as you are eligible, even if you use VA care. It covers you outside VA. If you delay Part B, a permanent penalty is added to your premium.",
        ],
        sources: [S.healthEligibility, S.healthBenefits],
      },
    ],
    faqs: [
      {
        question: "Can I get VA health care if I don't have a disability rating?",
        answer: "Yes, you may. Eligibility depends on your service history and discharge status, not only on a rating. Veterans exposed to toxins or other hazards in service can enroll without applying for disability benefits first.",
      },
      {
        question: "Does my income stop me from getting VA health care?",
        answer: "It depends. Many veterans qualify through their service, rating or exposure, whatever they earn. If none of those apply, VA looks at your income, and some veterans above the limits can't enroll.",
      },
      {
        question: "Can I keep my private insurance?",
        answer: "Yes. VA says other coverage doesn't affect the VA health care benefits you can get.",
      },
      {
        question: "Does VA health care cover my family?",
        answer: "Enrollment is for the veteran. VA has separate programs for some family members. One is CHAMPVA, for certain survivors and dependents of veterans with a service-connected disability.",
      },
    ],
    related: ["disability-compensation", "pact-act", "pension"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "gi-bill",
    kind: "benefit",
    title: "GI Bill benefits: which one fits you",
    summary: "The Post-9/11 and Montgomery GI Bills compared: who qualifies, what each pays, how long you have, and how to apply.",
    category: "education",
    image: "hubEducation",
    keyPoints: [
      "There are three main programs: the Post-9/11 GI Bill, and the Montgomery GI Bill for Active Duty and for the Selected Reserve.",
      "The Post-9/11 GI Bill can pay your school directly, plus money for housing and books.",
      "How much of it you get depends on how long you served on active duty.",
      "You can use only one program for a single period of service, so compare before you choose.",
      "Only the Defense Department can approve a transfer to your family, and you must ask while you are still serving.",
    ],
    sections: [
      {
        heading: "The three programs compared",
        paragraphs: ["Each program covers up to 36 months of school or training. They differ in who qualifies, how they pay and when they run out."],
        table: {
          caption: "Main GI Bill programs",
          columns: ["Program", "Who it is for", "How it pays", "Time limit"],
          rows: [
            [
              "Post-9/11 GI Bill (Chapter 33)",
              "At least 90 days on active duty on or after September 11, 2001. Shorter service can count if you received a Purple Heart, or were discharged with a service-connected disability",
              "Tuition goes to your school. Housing and book money goes to you",
              "None if your service ended on or after January 1, 2013. Otherwise 15 years",
            ],
            [
              "Montgomery GI Bill Active Duty (Chapter 30)",
              "At least 2 years on active duty and an honorable discharge. The main category also needs $100 a month taken from your pay for your first 12 months",
              "A monthly payment to you",
              "Usually 10 years",
            ],
            [
              "Montgomery GI Bill Selected Reserve (Chapter 1606)",
              "A 6-year commitment in the Selected Reserve or National Guard, and you stay in good standing",
              "A monthly payment to you",
              "Usually ends the day you leave the Selected Reserve or Guard",
            ],
          ],
        },
        sources: [S.giBillCompare, S.post911, S.montgomeryActive, S.montgomeryReserve],
      },
      {
        heading: "How much of the Post-9/11 GI Bill you get",
        paragraphs: [
          "VA pays a percentage of the full benefit, based on your total active-duty time after September 10, 2001. You get 100% with 1,095 days or more. You also get 100% if you received a Purple Heart on or after September 11, 2001, or served at least 30 days in a row and were discharged for a service-connected disability.",
        ],
        table: {
          caption: "Percentage of the full benefit, and the most it can pay for a year at a private school (August 1, 2026 to July 31, 2027)",
          columns: ["Active-duty time", "Percentage", "Yearly cap, private school"],
          rows: [
            ["1,095 days or more", "100%", "$30,908.34"],
            ["910 to 1,094 days", "90%", "$27,817.51"],
            ["730 to 909 days", "80%", "$24,726.67"],
            ["545 to 729 days", "70%", "$21,635.84"],
            ["180 to 544 days", "60%", "$18,545.00"],
            ["90 to 179 days", "50%", "$15,454.17"],
          ],
        },
        note: "VA publishes the 100% cap. We multiplied it by each percentage, as VA's page explains. At a public school, the full benefit covers net in-state tuition and mandatory fees, with no dollar cap.",
        sources: [S.post911Rates, S.post911],
      },
      {
        heading: "What the Post-9/11 GI Bill covers",
        paragraphs: ["These are the main payments. Amounts are for August 1, 2026 to July 31, 2027, at the 100% level."],
        bullets: [
          "Tuition and fees, paid to your school",
          "A monthly housing allowance, if you are in school more than half time",
          "Up to $1,000 a year for books and supplies. At a college, that is up to $41.67 per credit hour",
          "Up to $2,000 for a licensing or certification test",
          "Up to $100 a month for a tutor, up to $1,200 in total",
          "A one-time $500 payment, if you have to move from a very rural area to attend",
        ],
        note: "You can also use it for trade school, on-the-job training, apprenticeships and flight training. If a private or out-of-state school costs more than the cap, ask whether it takes part in the Yellow Ribbon Program.",
        sources: [S.post911Rates, S.post911],
      },
      {
        heading: "How the housing allowance works",
        paragraphs: [
          "For classes in person, VA starts with the military housing rate for an E-5 with dependents where your school is. It then adjusts for your benefit percentage and how many classes you take. You need to be more than half time to get any.",
          "If all your classes are online, the most you can get is $1,198 a month. One class in person may qualify you for the higher local rate. At a school outside the U.S., the most is $2,396 a month.",
        ],
        example: {
          title: "a part-time student",
          paragraphs: [
            "Say the housing rate near a school is $2,000 a month. That is a number we made up. The student has an 80% benefit and takes 9 credits where 12 is full time. VA rounds 9 divided by 12 to 80%.",
            "$2,000 times 80% times 80% is $1,280 a month.",
          ],
        },
        note: "VA doesn't pay housing during breaks between terms, and pays part of a month when a term starts or ends mid-month. Plan for those gaps.",
        sources: [S.post911Rates, S.post911],
      },
      {
        heading: "Short and accelerated classes",
        paragraphs: [
          "A short class can count for more than its credits suggest. For undergraduate classes in a term shorter or longer than a standard semester or quarter, VA converts your credits into equivalent credits. It then compares those with full time. A light load on paper can come out as full time.",
        ],
        example: {
          title: "4 credits in a 6-week summer session",
          paragraphs: [
            "VA gives this one, for an undergraduate at a school on the semester system. 4 credits times 18 weeks, divided by 6 weeks, is 12 equivalent credits.",
            "Where 12 credits is full time, that student counts as full time, and gets the full housing allowance for their benefit percentage.",
          ],
        },
        note: "If you take two classes of different lengths, your rate can drop when the shorter one ends. At 50% or less, housing pay stops. Graduate programs use the school's own measure of full time. Ask your school's certifying official how your classes will be reported.",
        sources: [S.schoolMath, S.post911Rates],
      },
      {
        heading: "Choosing one, and using two",
        paragraphs: [
          "You can use only one GI Bill program for a single period of service, and you can't switch once you have chosen. VA's GI Bill Comparison Tool shows what each would pay at a given school. Check it before you apply.",
          "Some veterans can combine programs, up to 48 months in total. If you had two or more qualifying periods of active duty, or one period of 56 months or more, you may be able to use both the Post-9/11 GI Bill and the Montgomery GI Bill Active Duty. This follows two court decisions, Rudisill and Perkins. If you had two or more periods, VA says it reviews your entitlement automatically and tells you about any change.",
          "If you have a service-connected disability that limits your work, look at Veteran Readiness and Employment first. VA says using it first doesn't reduce your GI Bill months.",
        ],
        sources: [S.giBillCompare, S.post911],
      },
      {
        heading: "Transferring benefits to family",
        paragraphs: [
          "You may be able to transfer unused Post-9/11 GI Bill months to a spouse or child. The Defense Department decides, not VA. You ask through milConnect, and you have to do it while you are still serving.",
        ],
        bullets: [
          "You have at least 6 years of service when the request is approved, and agree to serve 4 more",
          "The family member is enrolled in DEERS",
          "A spouse can start right away. They can't get the housing allowance while you are on active duty",
          "A child can start once you have 10 years of service. They must be 18 or have a high school diploma, and be under 26",
        ],
        note: "If you leave before you finish the added service, your family may lose the benefit and you may owe VA for what it paid. There are exceptions, such as some medical and hardship discharges. If you received a Purple Heart, the service requirement doesn't apply, but you still have to ask while you are on active duty.",
        sources: [S.giBillTransfer],
      },
      {
        heading: "How to apply",
        paragraphs: ["VA takes an average of 30 days to process education claims. Apply early enough to have an answer before your bill is due."],
        steps: [
          { title: "Check the program", body: "Make sure your school and program are approved for VA benefits, in the Comparison Tool or with the school. If VA hasn't approved it, you pay all the costs yourself." },
          { title: "Gather your details", body: "You need your Social Security number, bank details, education and military history, and basic information about the school." },
          { title: "Apply", body: "Use VA Form 22-1990 online, or mail it to the Department of Veterans Affairs, Claims Intake Center, PO Box 5215, Janesville, WI 53547. Family members using transferred benefits use VA Form 22-1990e." },
          { title: "Talk to your school's certifying official", body: "The school has to certify your enrollment to VA. This is often someone in the financial aid or registrar's office." },
          { title: "Verify your enrollment each month", body: "If you don't, monthly payments such as housing can stop." },
        ],
        note: "Questions about education benefits have their own number: 888-442-4551 (TTY: 711), Monday through Friday, 8:00 a.m. to 7:00 p.m. ET. GI Bill® is a registered trademark of the U.S. Department of Veterans Affairs.",
        sources: [S.giBillApply, S.montgomeryActive, S.post911],
      },
    ],
    faqs: [
      {
        question: "Which GI Bill should I use?",
        answer: "It depends on your service and your school. The Post-9/11 GI Bill pays tuition to the school plus housing and books. The Montgomery programs pay you a monthly amount. Compare both at your school in VA's GI Bill Comparison Tool first, because you can't switch for the same period of service.",
      },
      {
        question: "Does the Post-9/11 GI Bill expire?",
        answer: "Not if your service ended on or after January 1, 2013. If it ended before that date, your benefits expire 15 years after your last separation from active service.",
      },
      {
        question: "Can I use the GI Bill for a trade or apprenticeship?",
        answer: "Yes. It covers vocational and technical training, on-the-job training, apprenticeships, licensing tests and more, if the program is approved.",
      },
      {
        question: "Can I transfer my GI Bill after I leave the military?",
        answer: "No. You have to ask for a transfer while you are still serving. After that, you can use milConnect to change or cancel months you have already transferred.",
      },
    ],
    faqSources: [S.giBill],
    related: ["home-loans", "health-care"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-30",
  }),
  defineGuide({
    slug: "home-loans",
    kind: "benefit",
    title: "VA home loans: how they work",
    summary: "Who qualifies for a VA-backed home loan, what the funding fee costs, how entitlement and loan limits work, and the steps to buy.",
    category: "housing",
    image: "hubHousing",
    keyPoints: [
      "A private lender makes the loan. VA backs part of it, so the lender can offer better terms.",
      "In most cases, VA-backed loans don't require a down payment.",
      "You need a Certificate of Eligibility (COE), and you must also meet your lender's credit and income standards.",
      "Most borrowers pay a one-time funding fee. Many veterans with a service-connected disability don't.",
      "You can use the benefit more than once.",
    ],
    sections: [
      {
        heading: "How it works",
        paragraphs: [
          "VA doesn't lend you the money, apart from one program for Native American veterans. You borrow from a bank, mortgage company or credit union, and VA promises to repay the lender part of the loan if you can't. That lowers the lender's risk.",
          "VA lists these advantages of a VA-backed purchase loan.",
        ],
        bullets: [
          "No down payment, as long as the sales price isn't higher than the appraised value",
          "No private mortgage insurance",
          "No penalty for paying the loan off early",
          "Often better terms and interest rates than other loans",
          "Fewer closing costs, which the seller may pay",
        ],
        sources: [S.homeLoanTypes, S.homeLoanPurchase],
      },
      {
        heading: "Types of VA home loans",
        paragraphs: ["Four programs cover most needs."],
        table: {
          caption: "VA home loan programs",
          columns: ["Loan", "Use it to"],
          rows: [
            ["Purchase loan", "Buy, build or improve a home you will live in"],
            ["Interest Rate Reduction Refinance Loan (IRRRL)", "Refinance a VA-backed loan you already have, to lower or steady your payments"],
            ["Cash-out refinance", "Replace your loan and take cash from your home's equity"],
            ["Native American Direct Loan (NADL)", "Buy, build or improve a home on federal trust land, with VA as the lender. For Native American veterans, and veterans married to a Native American"],
          ],
        },
        sources: [S.homeLoanTypes, S.homeLoanEligibility],
      },
      {
        heading: "Who qualifies",
        paragraphs: [
          "Your service decides whether you can get a Certificate of Eligibility. These are the minimums for more recent service. VA's page lists earlier periods back to World War II.",
        ],
        table: {
          caption: "Minimum service for a COE",
          columns: ["Your service", "Minimum"],
          rows: [
            ["On active duty now", "90 continuous days"],
            ["Veteran, August 2, 1990 to today", "24 continuous months, or the full period of at least 90 days you were called up for"],
            ["Veteran, September 8, 1980 to August 1, 1990", "24 continuous months, or the full period of at least 181 days you were called up for"],
            ["National Guard", "90 days of active duty that isn't training, or 90 days under Title 32 with at least 30 in a row, or 6 creditable years if you are still serving, retired or were honorably discharged"],
            ["Reserve", "90 days of active duty that isn't training, or 6 creditable years in the Selected Reserve if you are still serving, retired or were honorably discharged"],
          ],
        },
        note: "Shorter service can be enough if you were discharged for a service-connected disability. Some surviving spouses also qualify. A COE isn't a loan approval: you must live in the home, and meet both VA's and the lender's standards for credit and income.",
        sources: [S.homeLoanEligibility, S.homeLoanPurchase],
      },
      {
        heading: "How to get your COE",
        paragraphs: ["The COE shows your lender that you qualify. There are three ways to get one."],
        bullets: [
          "Online at VA.gov",
          "Through your lender, who may be able to get it from VA's system for you",
          "By mail, with VA Form 26-1880. This can take longer",
        ],
        note: "Veterans need a copy of their DD214. Active-duty members need a signed statement of service. Guard and Reserve members may need points statements or other records.",
        sources: [S.homeLoanCoe],
      },
      {
        heading: "The funding fee",
        paragraphs: [
          "The VA funding fee is a one-time charge. VA says it lowers the cost of the program for taxpayers, because these loans don't require a down payment or monthly mortgage insurance. It is a percentage of the loan, not of the home's price. You can pay it at closing or add it to the loan.",
        ],
        table: {
          caption: "Funding fee on a purchase loan, and what it comes to on a $300,000 home. VA rates effective April 7, 2023",
          columns: ["Down payment", "First use", "After first use"],
          rows: [
            ["None", "2.15% ($6,450)", "3.3% ($9,900)"],
            ["5% ($15,000)", "1.5% ($4,275)", "1.5% ($4,275)"],
            ["10% ($30,000)", "1.25% ($3,375)", "1.25% ($3,375)"],
          ],
        },
        note: "The dollar amounts are our own math. Other loans have their own rates. A cash-out refinance is 2.15% on first use and 3.3% after. An IRRRL is 0.5%, and a NADL purchase is 1.25%.",
        sources: [S.homeLoanFees],
      },
      {
        heading: "Who doesn't pay the funding fee",
        paragraphs: ["You don't pay it if one of these is true for you."],
        bullets: [
          "You receive VA compensation for a service-connected disability",
          "You are eligible for that compensation, but get retirement or active-duty pay instead",
          "You receive Dependency and Indemnity Compensation as a surviving spouse",
          "You are a service member with a proposed or memorandum rating, given before closing, that says you are eligible for compensation",
          "You are on active duty and show, on or before closing, that you received a Purple Heart",
        ],
        note: "If VA later awards you compensation with an effective date before your loan closed, you may be able to get the fee back. Call VA at 877-827-3702.",
        links: [{ label: "How disability compensation works", href: "/benefits/disability-compensation" }],
        sources: [S.homeLoanFees],
      },
      {
        heading: "Entitlement and loan limits",
        paragraphs: [
          "Entitlement is the amount VA promises to cover for your lender. If you have full entitlement, VA sets no loan limit. Your lender still decides how much you can borrow, and the loan can't be more than the price or the appraised value, whichever is lower.",
          "If part of your entitlement is tied up in another loan, your county's loan limit matters. Most lenders want your entitlement, your down payment or both to cover at least 25% of the loan.",
        ],
        example: {
          title: "buying again with $50,000 of entitlement in use",
          paragraphs: [
            "VA gives this one. The county limit is $900,000, and 25% of that is $225,000. Take away the $50,000 already used, and $175,000 is left.",
            "Four times $175,000 is $700,000. That is the most that most lenders would lend with no down payment.",
          ],
        },
        note: "You may be able to restore used entitlement. One way is to sell the home and pay off the loan. If you pay the loan off but keep the home, you can restore it once.",
        sources: [S.homeLoanLimits],
      },
      {
        heading: "Steps to buying",
        paragraphs: ["The order matters, because each step protects the next one."],
        steps: [
          { title: "Get your COE and look at your budget", body: "Include closing costs. On a purchase loan you can add only the funding fee to the loan, so the rest is due at closing." },
          { title: "Compare lenders", body: "VA doesn't set interest rates or most fees. Many lenders charge a flat fee of 1% of the loan. Compare the rate, the fees and the total cost." },
          { title: "Sign a contract with the VA escape clause", body: "It lets you cancel without losing your earnest money deposit if the home appraises for less than the price." },
          { title: "Get an inspection as well as the appraisal", body: "The appraisal estimates value and checks basic property conditions. It isn't an inspection. VA strongly recommends that you also get an inspection, to check for major defects." },
          { title: "Read the Closing Disclosure", body: "Your lender must give it to you at least 3 business days before closing. Check the terms and costs against what you were promised." },
        ],
        note: "If the home appraises too low, you can ask the seller to lower the price, request a Reconsideration of Value through your real estate agent and lender, pay the difference, or use the escape clause to cancel.",
        sources: [S.homeLoanBuying, S.homeLoanFees, S.homeLoanCoe],
      },
    ],
    faqs: [
      {
        question: "Do VA home loans require a down payment?",
        answer: "In most cases, no. VA says you can buy with no down payment as long as the sales price isn't higher than the home's appraised value. Your lender may ask for one if you don't have enough entitlement left.",
      },
      {
        question: "What credit score do I need for a VA loan?",
        answer: "VA doesn't set a minimum credit score, but some lenders do. VA suggests contacting more than one lender to compare.",
      },
      {
        question: "Can I use a VA loan more than once?",
        answer: "Yes. VA describes it as a lifetime benefit. You can use it again if you restore your entitlement, or if you have enough left.",
      },
      {
        question: "Can I buy a rental property with a VA loan?",
        answer: "You have to live in the home you buy with the loan. A purchase loan can cover a home with up to 4 units.",
      },
      {
        question: "Can the seller pay my closing costs?",
        answer: "Yes. You and the seller can negotiate who pays. VA doesn't limit credits for closing costs, but it limits other seller concessions to 4% of the home's reasonable value.",
      },
    ],
    faqSources: [S.homeLoans],
    related: ["disability-compensation", "gi-bill"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-28",
  }),
  defineGuide({
    slug: "pension",
    kind: "benefit",
    title: "VA pension and Aid and Attendance",
    summary: "Who qualifies for a VA pension, the income and net worth limits, how the payment is worked out, and what Aid and Attendance adds.",
    category: "pension",
    keyPoints: [
      "A VA pension is for wartime veterans with limited income and net worth. The disability doesn't have to be connected to service.",
      "You also need to be 65 or older, have a qualifying disability, or get SSDI or SSI.",
      "VA pays the difference between your income and a yearly limit set by Congress.",
      "Aid and Attendance raises that limit if you need help with daily activities.",
      "You can't get a pension and disability compensation at the same time. VA pays the greater one.",
    ],
    sections: [
      {
        heading: "Pension or disability compensation?",
        paragraphs: ["The names cause a lot of confusion. They are separate benefits with different rules."],
        table: {
          caption: "How the two benefits differ",
          columns: ["Topic", "VA pension", "Disability compensation"],
          rows: [
            ["Who it is for", "Wartime veterans with financial need", "Veterans with a service-connected disability, from wartime or peacetime"],
            ["What decides the amount", "Your income", "Your disability rating"],
            ["Income and net worth", "Both have limits", "No limits"],
            ["The disability", "Doesn't have to be connected to service", "Must be connected to service"],
          ],
        },
        note: "If you qualify for both, VA pays whichever is greater.",
        links: [{ label: "How disability compensation works", href: "/benefits/disability-compensation" }],
        sources: [S.pensionOrCompensation],
      },
      {
        heading: "Who qualifies",
        paragraphs: ["You must not have a dishonorable discharge, and your family income and net worth must be within the limits. You also need to meet one of these."],
        bullets: [
          "You are at least 65",
          "You have a permanent and total disability",
          "You are a patient in a nursing home for long-term care because of a disability",
          "You get Social Security Disability Insurance or Supplemental Security Income",
        ],
        table: {
          caption: "Service you need. Each needs at least 1 day during a wartime period",
          columns: ["When you started active duty", "Length of service"],
          rows: [
            ["Before September 8, 1980", "At least 90 days"],
            ["After September 7, 1980, enlisted", "At least 24 months, or the full period you were called up for, with some exceptions"],
            ["After October 16, 1981, as an officer", "You hadn't served at least 24 months on active duty before"],
          ],
        },
        sources: [S.pensionEligibility],
      },
      {
        heading: "Wartime periods",
        paragraphs: ["At least 1 day of your active duty has to fall inside one of these periods."],
        bullets: [
          "World War II: December 7, 1941 to December 31, 1946",
          "Korean conflict: June 27, 1950 to January 31, 1955",
          "Vietnam era, if you served in the Republic of Vietnam: November 1, 1955 to May 7, 1975",
          "Vietnam era, if you served elsewhere: August 5, 1964 to May 7, 1975",
          "Persian Gulf War: August 2, 1990 to a future date set by law or presidential proclamation",
        ],
        note: "VA also lists World War I and the Mexican border period.",
        sources: [S.pensionEligibility],
      },
      {
        heading: "The yearly limits",
        paragraphs: [
          "Congress sets a Maximum Annual Pension Rate, or MAPR. It is the most a pension can pay in a year, and it depends on your dependents and whether you qualify for Housebound or Aid and Attendance benefits.",
        ],
        table: {
          caption: "Maximum Annual Pension Rates, effective December 1, 2026",
          columns: ["Your household", "Basic pension", "With Housebound", "With Aid and Attendance"],
          rows: [
            ["No dependents", "$18,069", "$22,081", "$30,141"],
            ["One dependent", "$23,662", "$27,672", "$35,730"],
          ],
        },
        note: "Add $3,092 for each dependent after the first. Two veterans married to each other have their own rates.",
        sources: [S.pensionRates],
      },
      {
        heading: "How the payment is worked out",
        paragraphs: [
          "VA subtracts your yearly income from your MAPR and pays the difference in monthly amounts. Income includes pay, Social Security, investments and retirement, and your dependents' income.",
          "Some expenses reduce the income VA counts. Medical bills that no one pays you back for are the main one. Only the part above 5% of your MAPR counts: $903 with no dependents, or $1,183 with one.",
        ],
        example: {
          title: "one from VA, and one with medical bills",
          paragraphs: [
            "VA's example is a veteran with a spouse who qualifies for Aid and Attendance. The MAPR is $35,730 and the couple's income is $10,000. The pension is $25,730 a year, or $2,144 a month.",
            "Here is our own. A veteran with no dependents has a MAPR of $18,069, income of $12,000 and $3,903 in unreimbursed medical bills. VA takes $903 off the bills, so $3,000 counts. Income for VA purposes is $9,000, and the pension is $9,069 a year, a little over $755 a month.",
          ],
        },
        sources: [S.pensionRates],
      },
      {
        heading: "Net worth and gifts",
        paragraphs: [
          "From December 1, 2026 to November 30, 2027, the net worth limit is $169,593. VA adds your assets and your yearly income together, including your spouse's. Your home, your car and basic household items don't count.",
          "VA's example is $121,000 in assets and $14,000 in income. The total is $135,000, which is under the limit.",
          "VA also looks back 3 years before your claim. If you gave assets away or sold them for less than they were worth, and they would have put you over the limit, you can be refused a pension for up to 5 years.",
        ],
        note: "Be careful with anyone who offers to move your assets so that you qualify. Talk to an accredited representative before you transfer anything.",
        links: [{ label: "Find free help", href: "/free-help" }],
        sources: [S.pensionRates, S.pensionEligibility, S.accredited],
      },
      {
        heading: "Aid and Attendance, and Housebound",
        paragraphs: [
          "These add to a VA pension. You can get one or the other, not both. You may qualify for Aid and Attendance if at least one of these is true.",
        ],
        bullets: [
          "You need another person to help with daily activities, such as bathing, feeding and dressing",
          "You have to stay in bed for a large part of the day because of illness",
          "You are a patient in a nursing home because of a disability",
          "Your eyesight is very limited: 5/200 or less in both eyes even with glasses, or a visual field of 5 degrees or less",
        ],
        note: "Housebound is for people who spend most of their time at home because of a permanent disability. For both, use VA Form 21-2680. A medical examiner has to fill in part of it. If you are in a nursing home, you also need VA Form 21-0779.",
        sources: [S.pensionAid],
      },
      {
        heading: "How to apply",
        paragraphs: [
          "The form is VA Form 21P-527EZ, Application for Pension. Have your military, work and marriage history ready, along with your household's income, assets and unreimbursed medical costs. If you are under 65, you also need copies of your medical records.",
        ],
        bullets: [
          "Online at VA.gov. If you sign in with a verified account, starting the form also sets your potential start date",
          "Fill in the PDF and upload it with VA's QuickSubmit tool",
          "By mail: Department of Veterans Affairs, Pension Intake Center, PO Box 5365, Janesville, WI 53547-5365",
          "In person at a VA regional office",
          "With an accredited representative. VSO representatives are free",
        ],
        note: "Using a PDF or paper form? Send an intent to file first, so you don't lose time while you gather records.",
        links: [{ label: "How an intent to file works", href: "/guides/intent-to-file" }],
        sources: [S.pensionApply, S.intentToFile, S.accredited],
      },
    ],
    faqs: [
      {
        question: "Does Social Security count as income for a VA pension?",
        answer: "Yes. VA includes Social Security benefits when it works out your income. Some expenses, such as unreimbursed medical costs above 5% of your MAPR, can lower the amount it counts.",
      },
      {
        question: "Does my house count toward the net worth limit?",
        answer: "No. VA doesn't count your primary residence, your car or basic home items. It does count things like investments, other property and boats.",
      },
      {
        question: "Can I get Aid and Attendance without a pension?",
        answer: "The version on this page is added to a VA pension, so you need to qualify for the pension. If you receive disability compensation, ask an accredited representative how Aid and Attendance works with that benefit.",
      },
      {
        question: "Can a surviving spouse get a pension?",
        answer: "Possibly. VA has a separate Survivors Pension for the surviving spouse or child of a veteran with wartime service. It has its own rules and application.",
      },
    ],
    faqSources: [S.pension],
    related: ["disability-compensation", "health-care", "intent-to-file"],
    ...reviewedBy("jose-mendoza", "2026-12-29"),
    publishedOn: "2026-12-28",
    updatedOn: "2026-12-28",
  }),
];
