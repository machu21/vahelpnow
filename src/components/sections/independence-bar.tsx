import Link from "next/link";
import { Container } from "@/components/ui/layout";
import { SITE } from "@/content/site";

/** Shown above the header on every page. Visitors and ad reviewers must never mistake this site for VA. */
export function IndependenceBar() {
  return (
    <div className="border-b border-hairline-dark bg-ink-deep text-paper" data-testid="independence-bar">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-[0.78rem]">
        <p>
          <strong className="font-semibold">{SITE.independence}</strong> <span className="text-paper/75">{SITE.neverPay}</span>
        </p>
        <p className="flex gap-4 font-mono text-[0.7rem] uppercase tracking-[0.1em]">
          <Link href="/about" className="link-reveal text-paper/80 hover:text-paper">
            About us
          </Link>
          <Link href="/free-help" className="link-reveal text-star hover:text-paper">
            Free help
          </Link>
        </p>
      </Container>
    </div>
  );
}
