import Link from "next/link";
import { CrisisLine } from "@/components/sections/site-footer";
import { PageIntro } from "@/components/sections/page-intro";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Grid, Section } from "@/components/ui/layout";
import { CRISIS_LINE, SITE, VA_CONTACT } from "@/content/site";
import { pageMetadata } from "@/services/content";
import { webPageJsonLd } from "@/services/structured-data";

const PAGE = {
  title: "Free help with a VA claim",
  description: "Where to get free, accredited help with a VA claim, and how to reach VA directly. You never have to pay to file.",
  path: "/free-help",
} as const;

export const metadata = pageMetadata(PAGE);

const OPTIONS = [
  {
    title: "Accredited Veterans Service Organization (VSO) representative",
    body: "VA says help from an accredited VSO representative on your VA benefit claims is always free. They can file with you and represent you.",
    href: "/accredited-representatives",
    cta: "Find an accredited representative in your state",
  },
  {
    title: "VA directly",
    body: `Call VA at ${VA_CONTACT.phone} or use VA.gov to file, check a claim, or ask about your benefits.`,
    href: VA_CONTACT.site,
    cta: "Go to VA.gov",
  },
] as const;

/** No ads on this page: it exists to send people to free help. */
export default function FreeHelpPage() {
  return (
    <>
      <JsonLdScript data={webPageJsonLd({ ...PAGE, crumbs: [{ name: "Free help", path: PAGE.path }] })} />
      <PageIntro
        eyebrow="Free help"
        title="You never have to pay to file a VA claim."
        lede={`Free, accredited help is available for every step. ${SITE.name} is an independent website and can't work on your claim, but these people can.`}
      />
      <Section>
        <Container>
          <ul className="grid grid-cols-1 gap-px border-y border-ink bg-hairline md:grid-cols-2">
            {OPTIONS.map((option) => (
              <li key={option.title} className="bg-paper py-8 md:px-8 md:first:pl-0">
                <h2 className="text-2xl font-semibold tracking-[-0.025em]">{option.title}</h2>
                <p className="mt-3 text-ink-soft">{option.body}</p>
                <Link href={option.href} className="link-reveal mt-6 inline-block font-semibold">
                  {option.cta} →
                </Link>
              </li>
            ))}
          </ul>
          <Grid className="mt-16 gap-y-8">
            <div className="col-span-4 md:col-span-6">
              <h2 className="text-display text-3xl">A note on paid claim help</h2>
              <p className="mt-4 text-ink-soft">
                VA says accredited attorneys and claims agents can charge fees for their services. Be cautious of anyone who is not accredited and asks for
                payment to help with a claim. You can check accreditation with VA&apos;s accredited representative tool.
              </p>
            </div>
            <div className="col-span-4 border-t-2 border-signal pt-6 md:col-span-5 md:col-start-8">
              <h2 className="font-semibold">If you are in crisis</h2>
              <p className="mt-2 text-ink-soft">{CRISIS_LINE.name}: free, confidential, 24/7.</p>
              <div className="mt-4">
                <CrisisLine tone="paper" />
              </div>
            </div>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
