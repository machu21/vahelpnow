import { AdSlot } from "@/components/ads/ad-slot";
import { DisabilityCalculator } from "@/components/interactive/disability-calculator";
import { PageIntro } from "@/components/sections/page-intro";
import { TextLink } from "@/components/ui/button";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Grid, Section } from "@/components/ui/layout";
import { CURRENT_RATES } from "@/content/rates/current";
import { pageMetadata } from "@/services/content";
import { CALCULATOR_PATH, calculatorJsonLd } from "@/services/structured-data";

const PAGE = {
  title: "VA disability calculator: combined rating and pay",
  description: "Combine your VA disability ratings the way VA does and estimate your monthly payment with dependents, using VA's published rates.",
  path: CALCULATOR_PATH,
} as const;

export const metadata = pageMetadata({ ...PAGE, ownShareCard: true });

const STEPS = [
  { title: "Rank", body: "Ratings are put in order, highest first." },
  { title: "Combine", body: "Each next rating applies only to the part of you not already rated. 50% then 30% gives 65." },
  { title: "Round", body: "The final value rounds to the nearest 10: ending in 1–4 down, 5–9 up. 65 becomes 70%." },
] as const;

export default function CalculatorPage() {
  return (
    <>
      <JsonLdScript data={calculatorJsonLd({ title: PAGE.title, description: PAGE.description, ratesRetrievedOn: CURRENT_RATES.retrievedOn })} />
      <PageIntro
        eyebrow="Disability calculator"
        title="Your combined rating and monthly payment."
        lede="Enter each rating from your decision letter. We combine them the way VA explains it, then apply VA's published payment table for your household."
      />
      <Section className="!pt-14">
        <Container>
          <DisabilityCalculator rates={CURRENT_RATES} />
          {/* Ad sits well below the calculator controls, never beside them. */}
          <AdSlot placement="below-tool" pageType="tool" className="mt-20" />
        </Container>
      </Section>
      <Section tone="stone" aria-labelledby="how-title">
        <Container>
          <Grid className="gap-y-10">
            <div className="col-span-4 md:col-span-4">
              <h2 id="how-title" className="text-display text-3xl md:text-4xl">
                How VA math works
              </h2>
              <p className="mt-4 text-ink-soft">VA doesn&apos;t add ratings together. It uses a method it calls the whole person theory.</p>
              <div className="mt-6">
                <TextLink href="/benefits/disability-compensation">Disability compensation, explained</TextLink>
              </div>
            </div>
            <ol className="col-span-4 border-t border-ink md:col-span-7 md:col-start-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-6 border-b border-hairline py-5">
                  <span className="font-mono text-sm text-mute">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-semibold">{step.title}</span>
                    <span className="mt-1 block text-ink-soft">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
