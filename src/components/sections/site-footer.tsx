import Link from "next/link";
import { PrivacyChoicesLink } from "@/components/ads/privacy-choices";
import { Container, Grid, Hairline } from "@/components/ui/layout";
import { Logo } from "@/components/ui/logo";
import { GUIDES } from "@/content/guides";
import { FOOTER_NAV, PRIMARY_NAV } from "@/content/navigation";
import { CRISIS_LINE, SITE, VA_CONTACT } from "@/content/site";

function FooterColumn({ title, links }: { readonly title: string; readonly links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title} className="col-span-2 md:col-span-2">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-paper/50">{title}</p>
      <ul className="mt-5 space-y-3 text-[0.95rem]">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="link-reveal text-paper/80 hover:text-paper">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Crisis line is repeated on every page; it is the one thing a visitor in distress must find. */
export function CrisisLine({ tone = "ink" }: { readonly tone?: "ink" | "paper" }) {
  const outline = tone === "ink" ? "border-paper/40 hover:bg-paper hover:text-ink" : "border-ink hover:bg-ink hover:text-paper";
  return (
    <p className="flex flex-wrap gap-3">
      <a href={CRISIS_LINE.callHref} className="bg-signal-gradient px-4 py-2.5 text-sm font-semibold text-paper hover:bg-none hover:bg-signal-deep">
        {CRISIS_LINE.call}
      </a>
      <a href={CRISIS_LINE.textHref} className={`border px-4 py-2.5 text-sm font-semibold ${outline}`}>
        {CRISIS_LINE.text}
      </a>
      <a href={CRISIS_LINE.chatHref} className={`border px-4 py-2.5 text-sm font-semibold ${outline}`}>
        Chat online
      </a>
    </p>
  );
}

export function SiteFooter() {
  const hubs = GUIDES.filter((guide) => guide.kind === "benefit").map((guide) => ({
    href: `/benefits/${guide.slug}`,
    label: guide.title.split(/[:,]/)[0] ?? guide.title,
  }));
  return (
    <footer className="bg-ink pb-10 text-paper">
      <div aria-hidden="true" className="flag-stripes mb-16" />
      <Container>
        <section aria-labelledby="crisis-title" className="gap-10 border border-paper/20 p-6 md:flex md:items-center md:justify-between">
          <div>
            <h2 id="crisis-title" className="font-semibold">
              In crisis, or worried about a veteran? Free, confidential help, 24/7.
            </h2>
            <p className="mt-1 text-sm text-paper/70">{CRISIS_LINE.name}. You don&apos;t need to be enrolled in VA benefits.</p>
          </div>
          <div className="mt-4 md:mt-0 md:shrink-0">
            <CrisisLine />
          </div>
        </section>

        <Grid className="mt-16 gap-y-12">
          <div className="col-span-4 md:col-span-5">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-paper/70">{SITE.tagline}</p>
            <p className="mt-6 max-w-sm text-sm text-paper/60">
              {SITE.independence} For official information visit{" "}
              <a href={VA_CONTACT.site} className="underline hover:text-paper">
                VA.gov
              </a>{" "}
              or call VA at{" "}
              <a href={VA_CONTACT.phoneHref} className="font-mono underline hover:text-paper">
                {VA_CONTACT.phone}
              </a>
              .
            </p>
          </div>
          <FooterColumn title="Benefits" links={hubs} />
          <FooterColumn title="Tools" links={PRIMARY_NAV.filter((item) => item.href !== "/benefits")} />
          <FooterColumn title="About" links={FOOTER_NAV} />
        </Grid>
        <Hairline tone="dark" className="mt-16" />
        <div className="mt-6 flex flex-col justify-between gap-3 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-paper/50 sm:flex-row">
          <p>© {SITE.name}. General information, not legal advice.</p>
          <PrivacyChoicesLink />
        </div>
      </Container>
    </footer>
  );
}
