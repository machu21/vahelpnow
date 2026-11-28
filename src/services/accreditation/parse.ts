import { normaliseStateCode } from "@/content/us-states";
import type { AccreditationSnapshot, AccreditedPerson, RepresentativeKind, VsoOrganization } from "@/types/accreditation";

/**
 * Parses VA's accreditation "Excel" downloads (https://www.va.gov/ogc/apps/accreditation/index.asp).
 * They are HTML tables served as application/vnd.ms-excel, encoded as Windows-1252.
 * Pure functions only: the sync script and unit tests share them.
 */

export const ACCREDITATION_SOURCE = "https://www.va.gov/ogc/apps/accreditation/index.asp";

export const ACCREDITATION_LISTS = {
  attorney: { form: "Att", endpoint: "https://www.va.gov/ogc/apps/accreditation/attorneyexcellist.asp" },
  agent: { form: "CA", endpoint: "https://www.va.gov/ogc/apps/accreditation/caexcellist.asp" },
  vso: { form: "Rep", endpoint: "https://www.va.gov/ogc/apps/accreditation/repexcellist.asp" },
  organizations: { form: "Orgs", endpoint: "https://www.va.gov/ogc/apps/accreditation/orgsexcellist.asp" },
} as const;

export type ListName = keyof typeof ACCREDITATION_LISTS;
export type RawLists = Readonly<Record<ListName, string>>;

/**
 * Smallest plausible size of each list (VA published 5,229 / 715 / 8,738 / 87 on 2026-11-28).
 * A download below these is treated as truncated: the sync fails and the live site keeps its last good build.
 */
export const MINIMUM_ROWS: Readonly<Record<RepresentativeKind | "organizations", number>> = {
  attorney: 2500,
  agent: 300,
  vso: 4000,
  organizations: 40,
};

const HEADERS: Readonly<Record<ListName, readonly string[]>> = {
  attorney: ["Last Name", "First Name", "Date Accredited", "Registration Num", "POA Code", "City", "State", "Zip", "Phone"],
  agent: ["Last Name", "First Name", "Date Accredited", "Registration Num", "POA Code", "City", "State", "Zip", "Phone"],
  vso: ["Last Name", "First Name", "Registration Num", "City", "State", "Zip", "Phone"],
  organizations: ["Organization Name", "POA", "Org Phone", "Org City", "Org State", "Representative", "Rep City", "Rep State", "Rep Zip", "Registration Num"],
};

export class AccreditationParseError extends Error {}

export function decodeWindows1252(bytes: ArrayBuffer | Uint8Array): string {
  return new TextDecoder("windows-1252").decode(bytes);
}

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function cellText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (match, entity: string) => {
      if (entity[0] === "#") {
        const code = entity[1]?.toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : match;
      }
      return ENTITIES[entity.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** Returns the table as records keyed by header. Throws if VA changed the columns. */
export function parseTable(html: string, list: ListName): Record<string, string>[] {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) => [...(row[1] ?? "").matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cellText(cell[1] ?? "")));
  const [header, ...body] = rows;
  const expected = HEADERS[list];
  if (!header || header.join("|") !== expected.join("|")) {
    throw new AccreditationParseError(`${list}: unexpected columns ${JSON.stringify(header)}; expected ${JSON.stringify(expected)}`);
  }
  return body
    .filter((cells) => cells.length === expected.length)
    .map((cells) => Object.fromEntries(expected.map((name, index) => [name, cells[index] ?? ""])));
}

const blankToNull = (value: string | undefined): string | null => {
  const trimmed = (value ?? "").trim();
  return trimmed ? trimmed : null;
};

/** VA prefixes codes with an apostrophe so Excel keeps leading zeros: "'02903" → "02903". */
const stripExcelText = (value: string | undefined) => (value ?? "").trim().replace(/^'/, "");

export function normaliseZip(value: string | undefined): string | null {
  const match = /^(\d{5})/.exec(stripExcelText(value));
  return match?.[1] ?? null;
}

/** Formats ten-digit U.S. numbers as 555-555-0100. Anything else (international, extensions) is kept as VA wrote it. */
export function normalisePhone(value: string | undefined): string | null {
  const raw = blankToNull(value);
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (national.length === 10 && /^[2-9]/.test(national)) return `${national.slice(0, 3)}-${national.slice(3, 6)}-${national.slice(6)}`;
  return raw;
}

/** "11/24/2025" → "2025-11-24"; anything else → null. */
export function normaliseUsDate(value: string | undefined): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((value ?? "").trim());
  if (!match) return null;
  const [, month, day, year] = match;
  const iso = `${year}-${month?.padStart(2, "0")}-${day?.padStart(2, "0")}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso ? null : iso;
}

const isRegistration = (value: string) => /^\d{1,9}$/.test(value);

function person(row: Record<string, string>, kind: RepresentativeKind, organizations: readonly string[]): AccreditedPerson | null {
  const id = stripExcelText(row["Registration Num"]);
  const firstName = blankToNull(row["First Name"]);
  const lastName = blankToNull(row["Last Name"]);
  if (!isRegistration(id) || !lastName) return null;
  return {
    id,
    kind,
    firstName: firstName ?? "",
    lastName,
    city: blankToNull(row.City),
    state: normaliseStateCode(row.State ?? ""),
    zip: normaliseZip(row.Zip),
    phone: normalisePhone(row.Phone),
    accreditedOn: kind === "vso" ? null : normaliseUsDate(row["Date Accredited"]),
    organizations,
  };
}

export interface BuildResult {
  readonly snapshot: AccreditationSnapshot;
  /** Rows dropped because they had no registration number or name. */
  readonly skipped: number;
}

export function buildSnapshot(raw: RawLists, syncedAt: Date): BuildResult {
  let skipped = 0;

  // Organisations and which representatives work through each (joined on registration number).
  const organizations = new Map<string, VsoOrganization>();
  const membership = new Map<string, Set<string>>();
  for (const row of parseTable(raw.organizations, "organizations")) {
    const poa = stripExcelText(row.POA);
    const name = blankToNull(row["Organization Name"]);
    if (!poa || !name) {
      skipped += 1;
      continue;
    }
    if (!organizations.has(poa)) {
      organizations.set(poa, { poa, name, phone: normalisePhone(row["Org Phone"]), city: blankToNull(row["Org City"]), state: normaliseStateCode(row["Org State"] ?? "") });
    }
    const id = stripExcelText(row["Registration Num"]);
    if (isRegistration(id)) membership.set(id, (membership.get(id) ?? new Set()).add(poa));
  }

  const people: AccreditedPerson[] = [];
  const lists: readonly [ListName, RepresentativeKind][] = [
    ["vso", "vso"],
    ["attorney", "attorney"],
    ["agent", "agent"],
  ];
  for (const [list, kind] of lists) {
    const seen = new Set<string>();
    for (const row of parseTable(raw[list], list)) {
      const id = stripExcelText(row["Registration Num"]);
      const orgs = kind === "vso" ? [...(membership.get(id) ?? [])].sort() : [];
      const entry = person(row, kind, orgs);
      if (!entry || seen.has(entry.id)) {
        skipped += 1;
        continue;
      }
      seen.add(entry.id);
      people.push(entry);
    }
  }

  const snapshot: AccreditationSnapshot = {
    syncedAt: syncedAt.toISOString(),
    source: ACCREDITATION_SOURCE,
    sample: false,
    people,
    organizations: [...organizations.values()].sort((a, b) => a.name.localeCompare(b.name)),
  };
  return { snapshot, skipped };
}

/** Refuses snapshots that look truncated or malformed. Returns the problems found (empty when the snapshot is usable). */
export function sanityProblems({ snapshot, skipped }: BuildResult): string[] {
  const problems: string[] = [];
  const counts = { vso: 0, attorney: 0, agent: 0 };
  for (const entry of snapshot.people) counts[entry.kind] += 1;
  for (const kind of ["vso", "attorney", "agent"] as const) {
    if (counts[kind] < MINIMUM_ROWS[kind]) problems.push(`${kind}: ${counts[kind]} rows, expected at least ${MINIMUM_ROWS[kind]}`);
  }
  if (snapshot.organizations.length < MINIMUM_ROWS.organizations) {
    problems.push(`organizations: ${snapshot.organizations.length}, expected at least ${MINIMUM_ROWS.organizations}`);
  }
  if (skipped > snapshot.people.length * 0.02) problems.push(`${skipped} rows skipped as malformed (over 2%)`);
  return problems;
}
