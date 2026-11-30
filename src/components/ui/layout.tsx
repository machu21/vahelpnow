import type { ComponentPropsWithoutRef, ReactNode } from "react";

/** Five-point star, decorative. Colour comes from currentColor. */
export function Star({ className = "h-3 w-3" }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 1.5l2.47 7.6h7.99l-6.46 4.7 2.47 7.6L12 16.7l-6.47 4.7 2.47-7.6-6.46-4.7h7.99z" />
    </svg>
  );
}

export function Container({ children, className = "" }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

/** 12-column Swiss grid. Children place themselves with col-span utilities. */
export function Grid({ children, className = "" }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={`grid grid-cols-4 gap-x-5 md:grid-cols-12 md:gap-x-6 ${className}`}>{children}</div>;
}

type SectionProps = {
  readonly tone?: "paper" | "stone" | "ink" | "signal";
  readonly children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"section">, "children">;

/** `signal` is the Old Glory red band: white text only, never gold or red-on-red. */
const TONES = {
  paper: "bg-paper text-ink",
  stone: "bg-stone text-ink",
  ink: "bg-ink text-paper",
  signal: "bg-signal text-paper",
} as const;

export function Section({ tone = "paper", children, className = "", ...rest }: SectionProps) {
  return (
    <section className={`${TONES[tone]} py-20 md:py-28 lg:py-32 ${className}`} {...rest}>
      {children}
    </section>
  );
}

export function Hairline({ tone = "light", className = "" }: { readonly tone?: "light" | "dark"; readonly className?: string }) {
  return <hr className={`border-0 border-t ${tone === "light" ? "border-hairline" : "border-hairline-dark"} ${className}`} />;
}

/** Small uppercase mono label led by a star (red on light, gold on navy). Used above section headings. */
export function Eyebrow({ children, className = "", tone = "paper" }: { readonly children: ReactNode; readonly className?: string; readonly tone?: "paper" | "ink" }) {
  return (
    <p className={`flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] ${className}`}>
      <Star className={`h-3 w-3 shrink-0 ${tone === "ink" ? "text-star" : "text-signal"}`} />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lede,
  tone = "paper",
  id,
}: {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly lede?: string;
  readonly tone?: "paper" | "ink";
  readonly id?: string;
}) {
  return (
    <Grid className="mb-14 md:mb-20">
      <div className="col-span-4 md:col-span-7">
        <Eyebrow tone={tone} className={tone === "ink" ? "text-paper/70" : "text-mute"}>{eyebrow}</Eyebrow>
        <h2 id={id} className={`text-display mt-6 text-[2.25rem] sm:text-5xl lg:text-[3.5rem] ${tone === "ink" ? "text-paper" : ""}`}>
          {title}
        </h2>
      </div>
      {lede ? (
        <p className={`col-span-4 mt-6 self-end text-lg md:col-span-4 md:col-start-9 md:mt-0 ${tone === "ink" ? "text-paper/70" : "text-ink-soft"}`}>
          {lede}
        </p>
      ) : null}
    </Grid>
  );
}
