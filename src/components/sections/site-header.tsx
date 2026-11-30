import Link from "next/link";
import { MobileNav } from "@/components/interactive/mobile-nav";
import { Arrow } from "@/components/ui/button";
import { Container } from "@/components/ui/layout";
import { IndependenceBar } from "./independence-bar";
import { Logo } from "@/components/ui/logo";
import { PRIMARY_NAV } from "@/content/navigation";

export function SiteHeader() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      {/* First thing on every page; scrolls away so the sticky header stays compact on phones. */}
      <IndependenceBar />
      <header className="sticky top-0 z-50 bg-ink text-paper">
        <Container className="flex h-16 items-center justify-between">
          <Logo tone="light" />
          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-7 text-[0.92rem]">
              {PRIMARY_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-reveal whitespace-nowrap py-1 text-paper/80 transition-colors hover:text-paper">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="/tools/va-disability-calculator"
              data-track-location="header"
              data-track-label="Calculate your rating"
              className="group bg-signal-gradient hidden items-center gap-3 px-4 py-2.5 text-[0.88rem] font-semibold text-paper transition-colors hover:bg-none hover:bg-signal-deep sm:inline-flex"
            >
              Calculate your rating
              <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <MobileNav />
          </div>
        </Container>
        <div aria-hidden="true" className="flag-stripes" />
      </header>
    </>
  );
}
