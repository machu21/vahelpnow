import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Eyebrow, Grid } from "@/components/ui/layout";
import { formatDate } from "@/services/content";
import { documentJsonLd } from "@/services/structured-data";
import type { DocumentPage } from "@/types/domain";

/** Trust and legal pages. Never carries ads. */
export function DocumentView({ document }: { readonly document: DocumentPage }) {
  return (
    <article>
      <JsonLdScript data={documentJsonLd(document)} />
      <header className="star-field bg-ink text-paper">
        <Container className="pt-16 pb-14 md:pt-24">
          <Eyebrow tone="ink" className="text-paper/70">
            Last updated {formatDate(document.updatedOn)}
          </Eyebrow>
          <h1 className="text-display mt-8 text-5xl md:text-7xl">{document.title}</h1>
          <p className="mt-6 max-w-[56ch] text-lg text-paper/80">{document.summary}</p>
        </Container>
      </header>
      <Container className="py-16 md:py-24">
        <Grid>
          <div className="col-span-4 md:col-span-7 md:col-start-4">
            {document.sections.map((section, index) => (
              <section key={section.heading} className="border-t border-hairline py-8 first:border-t-ink">
                <h2 className="flex gap-5 text-xl font-semibold tracking-[-0.02em]">
                  <span className="font-mono text-sm font-normal text-mute">{String(index + 1).padStart(2, "0")}</span>
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mt-4 text-ink-soft">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </Grid>
      </Container>
    </article>
  );
}
