import Link from "next/link";
import { Fragment } from "react";
import { AdSlot } from "@/components/ads/ad-slot";
import { TextLink } from "@/components/ui/button";
import { EditorialImage } from "@/components/ui/editorial-image";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Eyebrow, Grid } from "@/components/ui/layout";
import { GuideCover } from "@/components/visuals/guide-cover";
import { getGuide } from "@/content/guides";
import { getReviewer } from "@/content/reviewers";
import { SITE } from "@/content/site";
import { formatDate, guidePath } from "@/services/content";
import { guideJsonLd } from "@/services/structured-data";
import type { Guide } from "@/types/domain";

export const CATEGORY_LABELS: Readonly<Record<Guide["category"], string>> = {
  disability: "Disability",
  "health-care": "Health care",
  education: "Education",
  housing: "Home loans",
  claims: "Claims",
  appeals: "Reviews and appeals",
};

/** Review status is part of the content, not decoration: YMYL readers and reviewers both need it. */
function ReviewStatus({ guide }: { readonly guide: Guide }) {
  const reviewer = getReviewer(guide.reviewerSlug);
  if (guide.status === "reviewed" && reviewer && guide.reviewedOn) {
    return (
      <p className="text-sm text-paper/75">
        Reviewed by <span className="font-semibold text-paper">{reviewer.name}</span>, {reviewer.credentials}, on {formatDate(guide.reviewedOn)}. Updated{" "}
        {formatDate(guide.updatedOn)}.
      </p>
    );
  }
  return (
    <p role="note" className="border-l-4 border-signal bg-stone px-4 py-3 text-sm text-ink">
      <strong>Draft, awaiting expert review.</strong> This page has not yet been checked by our reviewer. Confirm details on the linked VA.gov pages before
      acting on them. Updated {formatDate(guide.updatedOn)}.
    </p>
  );
}

export function GuideArticle({ guide }: { readonly guide: Guide }) {
  const pageType = guide.kind === "benefit" ? "benefit" : "guide";
  const related = guide.related.map((slug) => getGuide(slug)).filter((item): item is Guide => item !== undefined);

  return (
    <>
      <JsonLdScript data={guideJsonLd(guide)} />
      <article>
        <header className="star-field bg-ink text-paper">
          <Container className="pt-14 pb-12 md:pt-20">
            <nav aria-label="Breadcrumb" className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-paper/65">
              <Link href={guide.kind === "benefit" ? "/benefits" : "/guides"} className="link-reveal">
                {guide.kind === "benefit" ? "Benefits" : "Guides"}
              </Link>{" "}
              / {CATEGORY_LABELS[guide.category]}
            </nav>
            <Grid className="mt-8 gap-y-8">
              <div className="col-span-4 md:col-span-8">
                <h1 className="text-display text-[2.5rem] sm:text-6xl lg:text-[4.25rem]">{guide.title}</h1>
                <p className="mt-6 max-w-[60ch] text-xl text-paper/80">{guide.summary}</p>
              </div>
              <div className="col-span-4 md:col-span-8">
                <ReviewStatus guide={guide} />
              </div>
            </Grid>
            {guide.image ? (
              <EditorialImage
                slot={guide.image}
                priority
                sizes="(min-width: 1400px) 1300px, 100vw"
                className="mt-12"
                fallback={<GuideCover label={CATEGORY_LABELS[guide.category]} title={guide.title} />}
              />
            ) : null}
          </Container>
        </header>

        <Container className="py-14 md:py-20">
          <Grid>
            <nav aria-label="On this page" className="col-span-4 mb-10 md:col-span-3 md:mb-0">
              <div className="md:sticky md:top-24">
                <Eyebrow className="text-mute">On this page</Eyebrow>
                <ol className="mt-4 space-y-3 border-l border-hairline pl-4 text-sm">
                  {guide.sections.map((section, index) => (
                    <li key={section.heading}>
                      <a href={`#s${index + 1}`} className="link-reveal text-ink-soft hover:text-ink">
                        {section.heading}
                      </a>
                    </li>
                  ))}
                  {guide.faqs.length ? (
                    <li>
                      <a href="#faq" className="link-reveal text-ink-soft hover:text-ink">
                        Questions
                      </a>
                    </li>
                  ) : null}
                  <li>
                    <a href="#sources" className="link-reveal text-ink-soft hover:text-ink">
                      Sources
                    </a>
                  </li>
                </ol>
              </div>
            </nav>

            <div className="col-span-4 md:col-span-7 md:col-start-5">
              {guide.sections.map((section, index) => (
                <Fragment key={section.heading}>
                  <section id={`s${index + 1}`} className="scroll-mt-24 border-t border-hairline pt-8 pb-10 first:border-t-0 first:pt-0">
                    <h2 className="text-2xl font-semibold tracking-[-0.025em] md:text-3xl">{section.heading}</h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 40)} className="mt-5 text-[1.125rem] leading-[1.7] text-ink-soft">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets ? (
                      <ul className="mt-5 space-y-2">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-3 text-[1.0625rem] text-ink-soft">
                            <span aria-hidden="true" className="bg-signal-gradient mt-3 block h-[2px] w-3 shrink-0" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                  {index === 0 && guide.sections.length > 1 ? <AdSlot placement="in-article-1" pageType={pageType} /> : null}
                  {index === 2 && guide.sections.length > 3 ? <AdSlot placement="in-article-2" pageType={pageType} /> : null}
                </Fragment>
              ))}

              {guide.faqs.length ? (
                <section id="faq" className="scroll-mt-24 border-t border-ink pt-8">
                  <h2 className="text-2xl font-semibold tracking-[-0.025em]">Questions</h2>
                  <dl className="mt-6">
                    {guide.faqs.map((faq) => (
                      <div key={faq.question} className="border-b border-hairline py-5">
                        <dt className="font-semibold">{faq.question}</dt>
                        <dd className="mt-2 text-ink-soft">{faq.answer}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              <section id="sources" className="scroll-mt-24 mt-12 border-t border-ink pt-8">
                <h2 className="text-2xl font-semibold tracking-[-0.025em]">Sources</h2>
                <ol className="mt-5 space-y-3">
                  {guide.sources.map((source) => (
                    <li key={source.url} className="text-[0.95rem]">
                      <a href={source.url} className="link-reveal font-semibold" rel="noopener">
                        {source.title}
                      </a>
                      <span className="block font-mono text-xs text-mute">{source.url.replace("https://", "")}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-8 text-sm text-mute">
                  General information, not legal advice. {SITE.independence} For decisions about your own claim, talk to a{" "}
                  <Link href="/free-help" className="underline">
                    free accredited representative
                  </Link>{" "}
                  or VA.
                </p>
              </section>

              {related.length ? (
                <section className="mt-12 border-t border-hairline pt-8">
                  <h2 className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-mute">Read next</h2>
                  <ul className="mt-4 space-y-3">
                    {related.map((item) => (
                      <li key={item.slug}>
                        <TextLink href={guidePath(item)}>{item.title}</TextLink>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <AdSlot placement="below-content" pageType={pageType} />
            </div>
          </Grid>
        </Container>
      </article>
    </>
  );
}
