import Link from "next/link";
import { notFound } from "next/navigation";
import { RepresentativeFinder } from "@/components/interactive/representative-finder";
import { DirectoryNotes, SampleDataNotice } from "@/components/sections/directory-notes";
import { PageIntro } from "@/components/sections/page-intro";
import { TextLink } from "@/components/ui/button";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Grid, Section, SectionHeading } from "@/components/ui/layout";
import { VA_CONTACT } from "@/content/site";
import { DIRECTORY_PATH, STATES, stateBySlug, statePath, type UsState } from "@/content/us-states";
import { directoryMeta, formatSyncDate, hasListings, stateDirectory, type KindCounts } from "@/services/accreditation/directory";
import { pageMetadata } from "@/services/content";
import { webPageJsonLd } from "@/services/structured-data";

export function generateStaticParams() {
  return STATES.map((state) => ({ state: state.slug }));
}

export async function generateMetadata({ params }: PageProps<"/accredited-representatives/[state]">) {
  const state = stateBySlug((await params).state);
  if (!state) return {};
  const { counts } = stateDirectory(state.code);
  // A state with no listings is a thin page: keep it for visitors, out of the index.
  return pageMetadata({ ...statePage(state, counts), index: hasListings(counts), ownShareCard: true });
}

const number = (value: number) => value.toLocaleString("en-US");

function statePage(state: UsState, counts: KindCounts) {
  return {
    title: `Accredited VA representatives in ${state.name}`,
    description: `${number(counts.vso)} free VSO representatives and ${number(counts.attorney + counts.agent)} accredited attorneys and claims agents in ${state.name}, from VA's accreditation lists. Search by city or ZIP code.`,
    path: statePath(state),
  };
}

/** One state's directory. No ads: this page exists to connect veterans with accredited help. */
export default async function StateDirectoryPage({ params }: PageProps<"/accredited-representatives/[state]">) {
  const state = stateBySlug((await params).state);
  if (!state) notFound();
  const meta = directoryMeta();
  const directory = stateDirectory(state.code);
  const { counts } = directory;
  const total = counts.vso + counts.attorney + counts.agent;

  const page = statePage(state, counts);

  return (
    <>
      <JsonLdScript
        data={webPageJsonLd({
          ...page,
          type: "CollectionPage",
          crumbs: [
            { name: "Accredited representatives", path: DIRECTORY_PATH },
            { name: state.name, path: page.path },
          ],
          dateModified: meta.syncedAt,
          sources: [{ title: "VA Office of General Counsel accreditation search", url: VA_CONTACT.accreditationSearch }],
        })}
      />
      <PageIntro
        eyebrow={`Accredited help · ${state.code}`}
        title={`Accredited VA representatives in ${state.name}.`}
        lede={
          total
            ? `${number(counts.vso)} free VSO representatives, ${number(counts.attorney)} attorneys and ${number(counts.agent)} claims agents in ${state.name} are on VA's accreditation lists.`
            : `VA's lists show no accredited representatives with an address in ${state.name}. Representatives elsewhere can still help you.`
        }
      >
        <p className="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-paper/60">Copied from VA {formatSyncDate(meta.syncedAt)}</p>
      </PageIntro>

      <Section className="!pt-14" aria-labelledby="finder-title">
        <Container>
          {meta.sample ? <SampleDataNotice /> : null}
          <h2 id="finder-title" className="sr-only">
            Search listings in {state.name}
          </h2>
          {total ? (
            <RepresentativeFinder rows={directory.rows} organizationNames={directory.organizationNames} stateName={state.name} />
          ) : (
            <p className="border-y border-ink py-6 text-ink-soft">
              Try a neighboring state, or <Link href={DIRECTORY_PATH} className="underline">choose another state</Link>.
            </p>
          )}
          {directory.topCities.length ? (
            <p className="mt-10 text-sm text-ink-soft">
              Most listings in {state.name}: {directory.topCities.map((entry) => `${entry.city} (${number(entry.listings)})`).join(", ")}.
            </p>
          ) : null}
        </Container>
      </Section>

      {directory.organizations.length ? (
        <Section tone="stone" aria-labelledby="orgs-title">
          <Container>
            <SectionHeading
              id="orgs-title"
              eyebrow="Organizations"
              title={`Veterans Service Organizations in ${state.name}.`}
              lede="VSO representatives work through these organizations. The phone number reaches the organization, which may be a state or national office."
            />
            <ul className="divide-y divide-hairline border-y border-ink">
              {directory.organizations.map((org) => (
                <li key={org.poa} className="grid grid-cols-1 gap-x-6 gap-y-1 py-4 md:grid-cols-12">
                  <p className="font-semibold md:col-span-6">{org.name}</p>
                  <p className="text-sm text-ink-soft md:col-span-3">
                    {number(org.representatives)} {org.representatives === 1 ? "representative" : "representatives"} in {state.code}
                  </p>
                  <p className="md:col-span-3 md:text-right">
                    {org.phone ? (
                      <a href={`tel:${org.phone.replace(/[^\d+]/g, "")}`} className="font-mono text-sm font-semibold underline decoration-signal decoration-2 underline-offset-4">
                        {org.phone}
                      </a>
                    ) : (
                      <span className="text-sm text-mute">No phone listed</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <Section aria-label="About this list">
        <Container>
          <DirectoryNotes syncedAt={meta.syncedAt} />
          <Grid className="mt-16 gap-y-4 border-t border-hairline pt-10">
            <p className="col-span-4 text-ink-soft md:col-span-6">Before you call, it helps to know the steps of a claim.</p>
            <div className="col-span-4 flex flex-col gap-3 md:col-span-6 md:items-end">
              <TextLink href="/guides/how-to-file-a-va-disability-claim">How to file a VA disability claim</TextLink>
              <TextLink href={DIRECTORY_PATH}>Choose another state</TextLink>
            </div>
          </Grid>
        </Container>
      </Section>
    </>
  );
}
