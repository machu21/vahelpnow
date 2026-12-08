import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { SUPPRESSED_LISTINGS } from "@/content/accreditation-suppressions";
import { STATES, type UsState } from "@/content/us-states";
import { accreditationSnapshotSchema } from "@/lib/schemas";
import type { AccreditationSnapshot, AccreditedPerson, FinderRow, RepresentativeKind, VsoOrganization } from "@/types/accreditation";

/**
 * Reads the snapshot written by `npm run accreditation:sync` (runs before every build).
 * Synchronous on purpose: with Cache Components, fs.readFileSync completes during prerender, so the
 * directory pages stay fully static and are rebuilt when VA's lists change.
 */
export const DEFAULT_SNAPSHOT_PATH = path.join(".data", "accreditation.json");
const DEV_FIXTURE_PATH = path.join("tests", "fixtures", "accreditation-snapshot.json");

let cached: AccreditationSnapshot | null = null;

function snapshotPath(): string {
  const configured = process.env.ACCREDITATION_SNAPSHOT;
  if (configured) return path.resolve(configured);
  const real = path.resolve(DEFAULT_SNAPSHOT_PATH);
  if (existsSync(real)) return real;
  if (process.env.NODE_ENV === "development") {
    console.warn(`[accreditation] ${DEFAULT_SNAPSHOT_PATH} not found; using sample data. Run \`npm run accreditation:sync\` for VA's lists.`);
    return path.resolve(DEV_FIXTURE_PATH);
  }
  throw new Error(`[accreditation] ${DEFAULT_SNAPSHOT_PATH} not found. Run \`npm run accreditation:sync\` before building.`);
}

export function loadSnapshot(): AccreditationSnapshot {
  if (cached) return cached;
  // Read at build time only (every directory page is prerendered), so the snapshot is not traced into server output.
  const parsed = accreditationSnapshotSchema.parse(JSON.parse(readFileSync(/*turbopackIgnore: true*/ snapshotPath(), "utf8")));
  if (parsed.sample && process.env.VERCEL_ENV === "production") {
    throw new Error("[accreditation] Refusing to deploy sample directory data to production.");
  }
  const hidden = new Set(SUPPRESSED_LISTINGS.map((entry) => `${entry.kind}:${entry.id}`));
  cached = { ...parsed, people: parsed.people.filter((entry) => !hidden.has(`${entry.kind}:${entry.id}`)) };
  return cached;
}

export interface KindCounts {
  readonly vso: number;
  readonly attorney: number;
  readonly agent: number;
}

function countKinds(people: readonly AccreditedPerson[]): KindCounts {
  const counts = { vso: 0, attorney: 0, agent: 0 };
  for (const entry of people) counts[entry.kind] += 1;
  return counts;
}

/** True when VA lists anyone in the group. A state page without listings is thin content and is kept out of search. */
export const hasListings = (counts: KindCounts) => counts.vso + counts.attorney + counts.agent > 0;

export interface DirectoryMeta {
  readonly syncedAt: string;
  readonly sample: boolean;
  readonly counts: KindCounts;
  /** Listings with no U.S. state or territory (overseas, military mail, or blank). */
  readonly unplaced: number;
}

export function directoryMeta(): DirectoryMeta {
  const snapshot = loadSnapshot();
  return {
    syncedAt: snapshot.syncedAt,
    sample: snapshot.sample,
    counts: countKinds(snapshot.people),
    unplaced: snapshot.people.filter((entry) => entry.state === null).length,
  };
}

export function stateSummaries(): readonly { readonly state: UsState; readonly counts: KindCounts }[] {
  const people = loadSnapshot().people;
  return STATES.map((state) => ({ state, counts: countKinds(people.filter((entry) => entry.state === state.code)) }));
}

/** "SAN ANTONIO" and "san antonio" count as "San Antonio". Mixed-case names are kept as VA wrote them. */
export function cityLabel(city: string): string {
  if (city !== city.toUpperCase() && city !== city.toLowerCase()) return city;
  return city.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_match, lead: string, letter: string) => `${lead}${letter.toUpperCase()}`);
}

const KIND_ORDER: Readonly<Record<RepresentativeKind, number>> = { vso: 0, attorney: 1, agent: 2 };

export interface StateDirectory {
  readonly counts: KindCounts;
  readonly rows: readonly FinderRow[];
  readonly organizationNames: Readonly<Record<string, string>>;
  /** VSOs with representatives in the state, most representatives first. */
  readonly organizations: readonly (VsoOrganization & { readonly representatives: number })[];
  readonly topCities: readonly { readonly city: string; readonly listings: number }[];
}

export function stateDirectory(code: string): StateDirectory {
  const snapshot = loadSnapshot();
  const people = snapshot.people
    .filter((entry) => entry.state === code)
    .sort(
      (a, b) =>
        KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
        (a.city ?? "").localeCompare(b.city ?? "") ||
        a.lastName.localeCompare(b.lastName) ||
        a.firstName.localeCompare(b.firstName),
    );

  const orgCounts = new Map<string, number>();
  const cityCounts = new Map<string, number>();
  for (const entry of people) {
    for (const poa of entry.organizations) orgCounts.set(poa, (orgCounts.get(poa) ?? 0) + 1);
    if (entry.city) {
      const city = cityLabel(entry.city);
      cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
    }
  }
  const byPoa = new Map(snapshot.organizations.map((org) => [org.poa, org]));
  const organizations = [...orgCounts]
    .flatMap(([poa, representatives]) => {
      const org = byPoa.get(poa);
      return org ? [{ ...org, representatives }] : [];
    })
    .sort((a, b) => b.representatives - a.representatives || a.name.localeCompare(b.name));

  return {
    counts: countKinds(people),
    rows: people.map((entry) => ({
      key: `${entry.kind}-${entry.id}`,
      id: entry.id,
      kind: entry.kind,
      name: `${entry.firstName} ${entry.lastName}`.trim(),
      city: entry.city,
      zip: entry.zip,
      phone: entry.phone,
      since: entry.accreditedOn,
      orgs: entry.organizations,
    })),
    organizationNames: Object.fromEntries(organizations.map((org) => [org.poa, org.name])),
    organizations,
    topCities: [...cityCounts]
      .map(([city, listings]) => ({ city, listings }))
      .sort((a, b) => b.listings - a.listings || a.city.localeCompare(b.city))
      .slice(0, 8),
  };
}

/** Sync dates are shown in U.S. Eastern time, the time zone VA's update schedule refers to. */
export function formatSyncDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "America/New_York" }).format(new Date(iso));
}
