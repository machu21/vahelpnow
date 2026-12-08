import Link from "next/link";
import { PageIntro } from "@/components/sections/page-intro";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Section } from "@/components/ui/layout";
import { SITE, VA_CONTACT } from "@/content/site";
import { pageMetadata } from "@/services/content";
import { webPageJsonLd } from "@/services/structured-data";

const PAGE = { title: "Contact", description: `Contact ${SITE.name} about corrections, feedback or advertising.`, path: "/contact" } as const;

export const metadata = pageMetadata(PAGE);

export default function ContactPage() {
  return (
    <>
      <JsonLdScript data={webPageJsonLd({ ...PAGE, type: "ContactPage", crumbs: [{ name: "Contact", path: PAGE.path }] })} />
      <PageIntro eyebrow="Contact" title="Contact us." lede="For corrections, feedback or questions about the site. We can't answer questions about your own claim." />
      <Section className="!pt-14">
        <Container>
          <dl className="max-w-2xl divide-y divide-hairline border-y border-ink">
            <div className="py-6">
              <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">Corrections and feedback</dt>
              <dd className="mt-2 text-lg">
                <a href={`mailto:${SITE.email}`} className="link-reveal font-mono">
                  {SITE.email}
                </a>
              </dd>
            </div>
            <div className="py-6">
              <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mute">Your own claim</dt>
              <dd className="mt-2 text-ink-soft">
                Contact VA at{" "}
                <a href={VA_CONTACT.phoneHref} className="font-mono underline">
                  {VA_CONTACT.phone}
                </a>{" "}
                or get{" "}
                <Link href="/free-help" className="underline">
                  free accredited help
                </Link>
                .
              </dd>
            </div>
          </dl>
        </Container>
      </Section>
    </>
  );
}
