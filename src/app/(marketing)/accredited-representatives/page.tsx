import Link from "next/link";
import { DirectoryNotes, SampleDataNotice } from "@/components/sections/directory-notes";
import { PageIntro } from "@/components/sections/page-intro";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Section, SectionHeading } from "@/components/ui/layout";
import { DIRECTORY_PATH, statePath } from "@/content/us-states";
import { VA_CONTACT } from "@/content/site";
import { directoryMeta, formatSyncDate, hasListings, stateSummaries } from "@/services/accreditation/directory";
import { pageMetadata } from "@/services/content";
import { collectionJsonLd } from "@/services/structured-data";

const PAGE = {
  title: "Find an accredited VA representative by state",
  description: "Search VA's lists of accredited VSO representatives, attorneys and claims agents by state. VSO representatives help with VA claims for free.",
  path: DIRECTORY_PATH,
} as const;

export const metadata = pageMetadata(PAGE);

const number = (value: number) => value.toLocaleString("en-US");

/** Directory hub. No ads: this page exists to connect veterans with accredited help. */
export default function AccreditedRepresentativesPage() {
  const meta = directoryMeta();
  const states = stateSummaries();

  return (
    <>
      <JsonLdScript
        data={collectionJsonLd({
          ...PAGE,
          crumbs: [{ name: "Accredited representatives", path: DIRECTORY_PATH }],
          dateModified: meta.syncedAt,
          sources: [{ title: "VA Office of General Counsel accreditation search", url: VA_CONTACT.accreditationSearch }],
          items: states.filter(({ counts }) => hasListings(counts)).map(({ state }) => ({ name: state.name, path: statePath(state) })),
        })}
      />
      <PageIntro
        eyebrow="Find accredited help"
        title="Find an accredited VA representative."
        lede={`${number(meta.counts.vso)} VSO representatives, ${number(meta.counts.attorney)} attorneys and ${number(meta.counts.agent)} claims agents are on VA's accreditation lists. Pick your state to search them.`}
      >
        <p className="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-paper/60">Copied from VA {formatSyncDate(meta.syncedAt)}</p>
      </PageIntro>

      <Section className="!pt-14">
        <Container>
          {meta.sample ? <SampleDataNotice /> : null}
          <SectionHeading id="states-title" eyebrow="By state" title="Choose your state or territory." />
          <nav aria-labelledby="states-title">
            <ul className="grid grid-cols-1 gap-px border-y border-ink bg-hairline sm:grid-cols-2 lg:grid-cols-4">
              {states.map(({ state, counts }) => (
                <li key={state.code} className="bg-paper">
                  <Link href={statePath(state)} className="group flex h-full flex-col justify-between gap-2 px-4 py-4 transition-colors hover:bg-stone">
                    <span className="font-semibold group-hover:underline">{state.name}</span>
                    <span className="font-mono text-xs text-mute">
                      {number(counts.vso)} free · {number(counts.attorney + counts.agent)} paid
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {meta.unplaced ? (
            <p className="mt-6 text-sm text-ink-soft">
              {number(meta.unplaced)} listings have an overseas, military or missing address. Search them on{" "}
              <a href={VA_CONTACT.accreditationSearch} className="underline">
                VA&apos;s accreditation search
              </a>
              .
            </p>
          ) : null}
        </Container>
      </Section>

      <Section tone="stone">
        <Container>
          <DirectoryNotes syncedAt={meta.syncedAt} />
        </Container>
      </Section>
    </>
  );
}
