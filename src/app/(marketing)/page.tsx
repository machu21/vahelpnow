import Link from "next/link";
import { AdSlot } from "@/components/ads/ad-slot";
import { BenefitCards } from "@/components/sections/benefit-cards";
import { GuideList } from "@/components/sections/guide-list";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { EditorialImage } from "@/components/ui/editorial-image";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Eyebrow, Grid, Section, SectionHeading, Star } from "@/components/ui/layout";
import { GuideCover } from "@/components/visuals/guide-cover";
import { VaMathFigure } from "@/components/visuals/va-math-figure";
import { GUIDES, SOURCES } from "@/content/guides";
import { CLAIM_STEPS, HOME_FAQS, KEY_NUMBERS } from "@/content/home";
import { CURRENT_RATES } from "@/content/rates/current";
import { SITE } from "@/content/site";
import { formatDate, guidePath, pageMetadata } from "@/services/content";
import { webPageJsonLd } from "@/services/structured-data";
import { formatUsd, veteranAloneRates } from "@/services/va-math";

const PAGE = {
  title: `${SITE.name}: plain-English help with VA benefits`,
  description:
    "Free, independent answers about VA disability rates, claims and benefits, checked against VA.gov. Not affiliated with the U.S. Department of Veterans Affairs.",
  path: "/",
} as const;

export const metadata = pageMetadata({ ...PAGE, absoluteTitle: true });

const PROMISES = [
  { title: "Free", body: "Everything here is free to read. You never have to pay to file a VA claim." },
  { title: "Independent", body: `${SITE.name} is not part of VA. We explain the rules and point you to the official source.` },
  { title: "Sourced", body: "Every page links to the VA.gov page or regulation it is based on, with review dates." },
] as const;

export default function HomePage() {
  const hubs = GUIDES.filter((guide) => guide.kind === "benefit");
  const guides = GUIDES.filter((guide) => guide.kind === "guide");
  const rates = veteranAloneRates(CURRENT_RATES);
  const topRate = rates[rates.length - 1]?.monthly ?? 0;
  const effective = formatDate(CURRENT_RATES.effectiveDate);

  return (
    <>
      <JsonLdScript data={webPageJsonLd({ ...PAGE, crumbs: [] })} />
      <section aria-labelledby="hero-title" className="star-field bg-ink text-paper">
        <Container className="pt-12 pb-14 md:pt-16 md:pb-16">
          <Grid className="items-center gap-y-12">
            <div className="col-span-4 md:col-span-7">
              <Eyebrow tone="ink" className="text-paper/75">
                Independent help with VA benefits
              </Eyebrow>
              <h1 id="hero-title" className="text-display mt-8 text-[3rem] sm:text-[4.25rem] md:text-[3.75rem] lg:text-[5rem] xl:text-[5.75rem]">
                VA benefits, in <span className="text-star">plain English.</span>
              </h1>
              <p className="mt-8 max-w-[52ch] text-lg text-paper/80 md:text-xl">
                Work out your combined rating, see what VA pays, and learn each step of a claim. Free to read, independent of VA, and linked to VA.gov
                sources.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/tools/va-disability-calculator" trackLocation="hero">
                  Calculate your rating
                </ButtonLink>
                <ButtonLink href="/free-help" variant="inverse" trackLocation="hero">
                  Get free help filing
                </ButtonLink>
              </div>
            </div>
            <div className="col-span-4 md:col-span-5">
              <EditorialImage
                slot="hero"
                priority
                sizes="(min-width: 1400px) 540px, (min-width: 768px) 40vw, 100vw"
                className="border border-ink-raised"
                fallback={<VaMathFigure />}
              />
            </div>
          </Grid>

          <dl className="mt-14 grid grid-cols-1 gap-px border-y border-ink-raised bg-ink-raised sm:grid-cols-3">
            <div className="flex flex-col-reverse bg-ink py-6 sm:px-6 sm:first:pl-0">
              <dt className="mt-2 text-sm text-paper/75">
                a month at a 100% rating, veteran alone. VA rates effective {effective}.{" "}
                <Link href="/rates/disability-compensation" className="underline hover:text-paper">
                  All rates
                </Link>
              </dt>
              <dd className="text-display text-4xl text-star">{formatUsd(topRate)}</dd>
            </div>
            <div className="flex flex-col-reverse bg-ink py-6 sm:px-6">
              <dt className="mt-2 text-sm text-paper/75">to file a VA claim. Accredited VSO representatives help for free.</dt>
              <dd className="text-display text-4xl text-star">$0</dd>
            </div>
            <div className="flex flex-col-reverse bg-ink py-6 sm:px-6">
              <dt className="mt-2 text-sm text-paper/75">to file your claim after you notify VA of your intent to file.</dt>
              <dd className="text-display text-4xl text-star">1 year</dd>
            </div>
          </dl>
        </Container>
      </section>

      <section aria-label="Our promises" className="border-b border-hairline">
        <Container>
          <dl className="grid grid-cols-1 gap-px bg-hairline md:grid-cols-3">
            {PROMISES.map((promise) => (
              <div key={promise.title} className="bg-paper py-8 md:px-6 md:first:pl-0">
                <dt className="flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]">
                  <Star className="h-4 w-4 text-signal" />
                  {promise.title}
                </dt>
                <dd className="mt-2 text-ink-soft">{promise.body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section aria-labelledby="benefits-title">
        <Container>
          <SectionHeading
            id="benefits-title"
            eyebrow="Benefits"
            title="Start with the benefit you need."
            lede="Each benefit page explains who qualifies, how it works and where to apply, with the VA.gov pages it comes from."
          />
          <BenefitCards guides={hubs} />
          <div className="mt-12">
            <TextLink href="/benefits">All benefits</TextLink>
          </div>
        </Container>
      </Section>

      <Section tone="stone" aria-labelledby="steps-title">
        <Container>
          <SectionHeading
            id="steps-title"
            eyebrow="How a claim works"
            title="A VA disability claim, in five steps."
            lede="Each step links to our guide and to the VA.gov page it is based on."
          />
          <Grid className="gap-y-10">
            <div className="hidden md:col-span-5 md:block">
              <div className="sticky top-28">
                <EditorialImage slot="filing" sizes="(min-width: 1400px) 540px, 40vw" fallback={<GuideCover label="Claims" title="Filing a VA claim" />} />
              </div>
            </div>
            <ol className="col-span-4 md:col-span-6 md:col-start-7">
              {CLAIM_STEPS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-t border-ink/20 py-8 first:border-t-0 first:pt-0 md:grid-cols-[4rem_1fr]">
                  <span aria-hidden="true" className="text-display text-5xl text-signal">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.025em]">{step.title}</h3>
                    <p className="mt-3 text-ink-soft">{step.body}</p>
                    <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.95rem]">
                      <TextLink href={guidePath(step.guide)}>Read the guide</TextLink>
                      <a href={step.source.url} rel="noopener" className="text-sm text-mute underline hover:text-ink">
                        Source: {step.source.title}
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Grid>
        </Container>
      </Section>

      <Section tone="ink" className="star-field" aria-labelledby="rates-title">
        <Container>
          <SectionHeading
            tone="ink"
            id="rates-title"
            eyebrow={`${CURRENT_RATES.year} disability pay`}
            title="What VA pays each month, by rating."
            lede={`For a veteran alone, with no dependents. Amounts effective ${effective}, copied from VA's published table.`}
          />
          <dl className="grid grid-cols-2 gap-px border border-ink-raised bg-ink-raised sm:grid-cols-5">
            {rates.map((row) => (
              <div key={row.rating} className="bg-ink p-4 sm:p-5">
                <dt className="font-mono text-sm text-star">{row.rating}%</dt>
                <dd className="mt-2 font-mono text-xl tracking-[-0.03em] sm:text-2xl">{formatUsd(row.monthly)}</dd>
                <dd aria-hidden="true" className="mt-4 h-1 bg-ink-raised">
                  <span className="block h-full bg-star" style={{ width: `${Math.round((row.monthly / topRate) * 100)}%` }} />
                </dd>
              </div>
            ))}
          </dl>
          <Grid className="mt-10 gap-y-8">
            <p className="col-span-4 text-paper/80 md:col-span-6">
              At a combined rating of 30% or higher, VA pays more if you have a dependent spouse, children or dependent parents. At 10% and 20%, the amount
              is the same with or without dependents.{" "}
              <a href={SOURCES.rates.url} rel="noopener" className="underline hover:text-paper">
                Source: {SOURCES.rates.title}
              </a>
            </p>
            <div className="col-span-4 flex flex-col gap-3 sm:flex-row md:col-span-5 md:col-start-8 md:justify-end md:self-end">
              <ButtonLink href="/tools/va-disability-calculator" trackLocation="home-rates">
                Calculate your payment
              </ButtonLink>
              <ButtonLink href="/rates/disability-compensation" variant="inverse" trackLocation="home-rates">
                Every rate
              </ButtonLink>
            </div>
          </Grid>
        </Container>
      </Section>

      <Section tone="signal" className="!py-16 md:!py-20" aria-labelledby="numbers-title">
        <Container>
          <h2 id="numbers-title" className="flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.14em]">
            <Star className="h-3 w-3 shrink-0" />
            Numbers to keep handy
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-px bg-paper/30 sm:-mx-6 sm:grid-cols-2 xl:grid-cols-4">
            {KEY_NUMBERS.map((item) => (
              <li key={item.figure} className="bg-signal py-6 sm:px-6">
                {item.tel ? (
                  <a href={item.tel} className="text-display whitespace-nowrap text-[1.75rem] underline-offset-4 hover:underline">
                    {item.figure}
                  </a>
                ) : (
                  <p className="text-display whitespace-nowrap text-[1.75rem]">{item.figure}</p>
                )}
                <p className="mt-3 text-paper/90">{item.label}</p>
                {item.source ? (
                  <a href={item.source.url} rel="noopener" className="mt-3 inline-block text-sm text-paper/90 underline hover:text-paper">
                    Source: {item.source.title}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="guides-title">
        <Container>
          <SectionHeading
            id="guides-title"
            eyebrow="Guides"
            title="Filing, exams and reviews, step by step."
            lede="Each guide covers one step and links to the VA.gov page it is based on."
          />
          <GuideList guides={guides} />
          <AdSlot placement="below-content" pageType="home" />
        </Container>
      </Section>

      <Section tone="stone" aria-labelledby="faq-title">
        <Container>
          <SectionHeading
            id="faq-title"
            eyebrow="Common questions"
            title="Quick answers, with the source."
            lede="Short answers from our guides. Open a guide for the full explanation and the VA.gov page behind it."
          />
          <div className="border-t border-ink">
            {HOME_FAQS.map((faq) => (
              <details key={faq.question} className="group border-b border-ink/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-semibold tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span aria-hidden="true" className="text-display text-3xl text-signal transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="max-w-[70ch] pb-7">
                  <p className="text-ink-soft">{faq.answer}</p>
                  <TextLink href={guidePath(faq.guide)} className="mt-4">
                    From our guide: {faq.guide.title}
                  </TextLink>
                </div>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="ink" aria-labelledby="help-title">
        <Container>
          <Grid className="items-center gap-y-10">
            <div className="col-span-4 md:col-span-6">
              <EditorialImage
                slot="freeHelp"
                sizes="(min-width: 1400px) 640px, (min-width: 768px) 48vw, 100vw"
                className="border border-ink-raised"
                fallback={<GuideCover label="Free help" title="Accredited help is free" />}
              />
            </div>
            <div className="col-span-4 md:col-span-5 md:col-start-8">
              <Eyebrow tone="ink" className="text-paper/70">
                Free help
              </Eyebrow>
              <h2 id="help-title" className="text-display mt-6 text-4xl md:text-[3.25rem]">
                You never have to pay to file a VA claim.
              </h2>
              <p className="mt-6 text-paper/80">
                Accredited Veterans Service Organization representatives help with claims for free. Find one in your state on VA&apos;s accreditation
                lists.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/accredited-representatives" trackLocation="home-help-band">
                  Find a representative
                </ButtonLink>
                <ButtonLink href="/free-help" variant="inverse" trackLocation="home-help-band">
                  Find free help
                </ButtonLink>
              </div>
            </div>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
