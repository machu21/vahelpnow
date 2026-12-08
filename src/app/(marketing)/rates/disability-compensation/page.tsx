import { AdSlot } from "@/components/ads/ad-slot";
import { PageIntro } from "@/components/sections/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Section } from "@/components/ui/layout";
import { CURRENT_RATES } from "@/content/rates/current";
import { DEPENDENT_RATINGS, DEPENDENT_STATUSES, STATUS_LABELS, type DependentRating, type DependentStatus } from "@/content/rates/types";
import { formatDate, pageMetadata } from "@/services/content";
import { webPageJsonLd } from "@/services/structured-data";
import { cellNote, formatUsd } from "@/services/va-math";

const rates = CURRENT_RATES;

const PAGE = {
  title: `${rates.year} VA disability rates: monthly pay chart`,
  description: `Monthly VA disability pay for every rating from 10% to 100%, with spouse, child and parent amounts. Effective ${formatDate(rates.effectiveDate)}, from VA's published table.`,
  path: "/rates/disability-compensation",
} as const;

export const metadata = pageMetadata({ ...PAGE, ownShareCard: true });

const GROUPS = [
  { label: "30% to 60%", ratings: DEPENDENT_RATINGS.slice(0, 4) },
  { label: "70% to 100%", ratings: DEPENDENT_RATINGS.slice(4) },
] as const;

const ADDED_ROWS = [
  { key: "childUnder18", label: "Each additional child under 18" },
  { key: "childInSchool", label: "Each additional child 18–23 in school" },
  { key: "spouseAidAndAttendance", label: "Spouse receiving Aid and Attendance" },
] as const;

/** Marks an amount VA prints that carries a caution; the note itself sits under the table. */
function NoteMark({ rating, status }: { readonly rating: DependentRating; readonly status: DependentStatus }) {
  if (!cellNote(rates, rating, status)) return null;
  return (
    <>
      <sup aria-hidden="true">*</sup>
      <span className="sr-only"> (see the note below the table)</span>
    </>
  );
}

export default function RatesPage() {
  return (
    <>
      <JsonLdScript
        data={webPageJsonLd({
          ...PAGE,
          crumbs: [{ name: `${rates.year} disability pay rates`, path: PAGE.path }],
          dateModified: rates.retrievedOn,
          sources: [{ title: "Current Veterans disability compensation rates", url: rates.sourceUrl }],
        })}
      />
      <PageIntro
        eyebrow="Rates"
        title={`${rates.year} VA disability pay rates.`}
        lede={`Monthly amounts effective ${formatDate(rates.effectiveDate)}, copied from VA's published table. VA adjusts rates each December 1; we update this page when VA publishes the new figures.`}
      >
        <div className="mt-6">
          <ButtonLink href="/tools/va-disability-calculator" trackLocation="rates-intro">
            Calculate your payment
          </ButtonLink>
        </div>
      </PageIntro>

      <Section className="!pt-14">
        <Container>
          <p className="text-sm text-mute">
            Source:{" "}
            <a href={rates.sourceUrl} className="underline">
              VA.gov, Current Veterans Disability Compensation Rates
            </a>
            , retrieved {formatDate(rates.retrievedOn)}.
          </p>

          <h2 className="text-display mt-12 text-3xl">10% and 20%</h2>
          <p className="mt-2 text-ink-soft">At these ratings, dependents don&apos;t change the payment.</p>
          <dl className="mt-6 grid max-w-md grid-cols-2 gap-px border-y border-ink bg-hairline">
            {([10, 20] as const).map((rating) => (
              <div key={rating} className="bg-paper py-5">
                <dt className="font-mono text-sm text-mute">{rating}%</dt>
                <dd className="mt-1 font-mono text-2xl">{formatUsd(rates.lowRatings[rating])}</dd>
              </div>
            ))}
          </dl>

          {GROUPS.map((group) => (
            <section key={group.label} className="mt-16" aria-labelledby={`rates-${group.label}`}>
              <h2 id={`rates-${group.label}`} className="text-display text-3xl">
                {group.label}
              </h2>
              {/* Phones: one compact table per rating, so nothing is wider than the screen. */}
              <div className="mt-6 space-y-8 md:hidden">
                {group.ratings.map((rating) => (
                  <table key={rating} className="w-full border-collapse text-left text-sm">
                    <caption className="border-b border-ink pb-2 text-left font-mono text-lg">{rating}%</caption>
                    <tbody>
                      {DEPENDENT_STATUSES.map((status) => (
                        <tr key={status} className="border-b border-hairline">
                          <th scope="row" className="py-2 pr-4 font-normal">
                            {STATUS_LABELS[status]}
                          </th>
                          <td className="py-2 text-right font-mono">
                            {formatUsd(rates.byStatus[rating][status])}
                            <NoteMark rating={rating} status={status} />
                          </td>
                        </tr>
                      ))}
                      {ADDED_ROWS.map((row) => (
                        <tr key={row.key} className="border-b border-hairline text-ink-soft">
                          <th scope="row" className="py-2 pr-4 font-normal">
                            + {row.label}
                          </th>
                          <td className="py-2 text-right font-mono">{formatUsd(rates.added[rating][row.key])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              </div>
              <table className="mt-6 hidden w-full border-collapse text-left md:table">
                <thead>
                  <tr className="border-b border-ink font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">
                    <th scope="col" className="py-3 pr-4 font-normal">
                      Household
                    </th>
                    {group.ratings.map((rating) => (
                      <th key={rating} scope="col" className="py-3 text-right font-normal">
                        {rating}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DEPENDENT_STATUSES.map((status) => (
                    <tr key={status} className="border-b border-hairline hover:bg-stone">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        {STATUS_LABELS[status]}
                      </th>
                      {group.ratings.map((rating) => (
                        <td key={rating} className="py-3 text-right font-mono">
                          {formatUsd(rates.byStatus[rating][status])}
                          <NoteMark rating={rating} status={status} />
                        </td>
                      ))}
                    </tr>
                  ))}
                  {ADDED_ROWS.map((row) => (
                    <tr key={row.key} className="border-b border-hairline text-ink-soft">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        + {row.label}
                      </th>
                      {group.ratings.map((rating) => (
                        <td key={rating} className="py-3 text-right font-mono">
                          {formatUsd(rates.added[rating][row.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rates.cellNotes
                .filter((entry) => group.ratings.some((rating) => rating === entry.rating))
                .map((entry) => (
                  <p key={`${entry.rating}-${entry.status}`} className="mt-4 max-w-[70ch] text-sm text-ink-soft">
                    <span aria-hidden="true">* </span>
                    {entry.note}
                  </p>
                ))}
            </section>
          ))}

          <AdSlot placement="below-content" pageType="rates" />
        </Container>
      </Section>
    </>
  );
}
