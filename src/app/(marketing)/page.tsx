import Link from "next/link";
import { AdSlot } from "@/components/ads/ad-slot";
import { GuideList } from "@/components/sections/guide-list";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { EditorialImage } from "@/components/ui/editorial-image";
import { Container, Eyebrow, Grid, Section, SectionHeading } from "@/components/ui/layout";
import { VaMathFigure } from "@/components/visuals/va-math-figure";
import { GUIDES } from "@/content/guides";
import { CURRENT_RATES } from "@/content/rates/2026";
import { SITE } from "@/content/site";
import { formatDate } from "@/services/content";
import { formatUsd } from "@/services/va-math";

const PROMISES = [
  { title: "Free", body: "Everything here is free to read. You never have to pay to file a VA claim." },
  { title: "Independent", body: `${SITE.name} is not part of VA. We explain the rules and point you to the official source.` },
  { title: "Sourced", body: "Every page links to the VA.gov page or regulation it is based on, with review dates." },
] as const;

export default function HomePage() {
  const hubs = GUIDES.filter((guide) => guide.kind === "benefit");
  const guides = GUIDES.filter((guide) => guide.kind === "guide");

  return (
    <>
      <section aria-labelledby="hero-title" className="border-b border-hairline">
        <Container className="pt-14 pb-14 md:pt-20">
          <Grid className="gap-y-10">
            <div className="col-span-4 md:col-span-8">
              <Eyebrow className="text-mute">Independent help with VA benefits</Eyebrow>
              <h1 id="hero-title" className="text-display mt-8 text-[3rem] sm:text-[4.25rem] lg:text-[5.75rem]">
                VA benefits, in plain English.
              </h1>
              <p className="mt-8 max-w-[56ch] text-lg text-ink-soft md:text-xl">
                Work out your combined rating, see what VA pays, and learn each step of a claim. Free to read, independent of VA, and linked to VA.gov
                sources.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/tools/va-disability-calculator" trackLocation="hero">
                  Calculate your rating
                </ButtonLink>
                <ButtonLink href="/free-help" variant="secondary" trackLocation="hero">
                  Get free help filing
                </ButtonLink>
              </div>
            </div>
            <aside className="col-span-4 border-t border-ink pt-6 md:col-span-3 md:col-start-10 md:self-end" aria-label={`${CURRENT_RATES.year} rates`}>
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">100% rating, veteran alone</p>
              <p className="mt-2 font-mono text-5xl tracking-[-0.05em]">{formatUsd(CURRENT_RATES.byStatus[100].alone, { cents: false })}</p>
              <p className="mt-2 text-sm text-ink-soft">
                a month, VA rates effective {formatDate(CURRENT_RATES.effectiveDate)}.{" "}
                <Link href="/rates/disability-compensation" className="underline">
                  All rates
                </Link>
              </p>
            </aside>
          </Grid>
          <EditorialImage slot="hero" priority sizes="(min-width: 1400px) 1300px, 100vw" className="mt-14" fallback={<VaMathFigure />} />
        </Container>
      </section>

      <section aria-label="Our promises" className="border-b border-hairline">
        <Container>
          <dl className="grid grid-cols-1 gap-px bg-hairline md:grid-cols-3">
            {PROMISES.map((promise) => (
              <div key={promise.title} className="bg-paper py-8 md:px-6 md:first:pl-0">
                <dt className="text-xl font-semibold tracking-[-0.02em]">{promise.title}</dt>
                <dd className="mt-2 text-ink-soft">{promise.body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section aria-labelledby="benefits-title">
        <Container>
          <SectionHeading id="benefits-title" eyebrow="Benefits" title="Start with the benefit you need." />
          <GuideList guides={hubs} />
          <div className="mt-8">
            <TextLink href="/benefits">All benefits</TextLink>
          </div>
        </Container>
      </Section>

      <Section tone="stone" aria-labelledby="guides-title">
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

      <Section tone="ink" aria-labelledby="help-title">
        <Container>
          <Grid className="gap-y-8">
            <h2 id="help-title" className="text-display col-span-4 text-4xl md:col-span-7 md:text-[3.25rem]">
              You never have to pay to file a VA claim.
            </h2>
            <div className="col-span-4 md:col-span-4 md:col-start-9 md:self-end">
              <p className="text-paper/75">Accredited Veterans Service Organization representatives help with claims for free. Here is how to find one.</p>
              <ButtonLink href="/free-help" className="mt-6 w-full" trackLocation="home-help-band">
                Find free help
              </ButtonLink>
            </div>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
