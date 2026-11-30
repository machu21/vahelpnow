import type { ReactNode } from "react";
import { Container, Eyebrow, Grid } from "@/components/ui/layout";

/**
 * Navy page header with a faint star field: headline on 8 columns, lede pinned to the right edge.
 * Children sit on navy, so they use paper/star text, never ink, mute or signal.
 */
export function PageIntro({
  eyebrow,
  title,
  lede,
  children,
}: {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly lede: string;
  readonly children?: ReactNode;
}) {
  return (
    <section className="star-field bg-ink text-paper">
      <Container className="pt-16 pb-16 md:pt-24 md:pb-20">
        <Eyebrow tone="ink" className="text-paper/70">
          {eyebrow}
        </Eyebrow>
        <Grid className="mt-8 gap-y-8">
          <h1 className="text-display col-span-4 text-[2.75rem] sm:text-6xl md:col-span-8 lg:text-[5rem]">{title}</h1>
          <div className="col-span-4 md:col-span-4 md:col-start-9 md:self-end">
            <p className="text-lg text-paper/80">{lede}</p>
            {children}
          </div>
        </Grid>
      </Container>
    </section>
  );
}
