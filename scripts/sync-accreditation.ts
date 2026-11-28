/**
 * Downloads VA's accreditation lists and writes .data/accreditation.json for the directory pages.
 *
 *   npm run accreditation:sync                 always download
 *   tsx scripts/sync-accreditation.ts --if-stale=12   skip when the snapshot is under 12 hours old (prebuild)
 *
 * Skipped when ACCREDITATION_SNAPSHOT points at a fixture (E2E builds).
 * Exits non-zero on any download, column or size problem, so a bad sync fails the build and the live
 * site keeps serving its last good deployment.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ACCREDITATION_LISTS, buildSnapshot, decodeWindows1252, sanityProblems, type ListName, type RawLists } from "../src/services/accreditation/parse";

const OUTPUT = path.resolve(".data", "accreditation.json");
const TIMEOUT_MS = 120_000;
const ATTEMPTS = 3;

async function download(list: ListName): Promise<string> {
  const { endpoint, form } = ACCREDITATION_LISTS[list];
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "user-agent": "Mozilla/5.0 (compatible; accreditation-directory-sync/1.0)",
          referer: "https://www.va.gov/ogc/apps/accreditation/index.asp",
        },
        body: new URLSearchParams({ ListTypeCheck: form }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return decodeWindows1252(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      console.warn(`[accreditation] ${list} attempt ${attempt} failed: ${String(error)}`);
    }
  }
  throw new Error(`[accreditation] ${list}: download failed after ${ATTEMPTS} attempts: ${String(lastError)}`);
}

function snapshotAgeHours(): number | null {
  if (!existsSync(OUTPUT)) return null;
  try {
    const { syncedAt } = JSON.parse(readFileSync(OUTPUT, "utf8")) as { syncedAt?: unknown };
    const time = typeof syncedAt === "string" ? Date.parse(syncedAt) : Number.NaN;
    return Number.isNaN(time) ? null : (Date.now() - time) / 3_600_000;
  } catch {
    return null;
  }
}

async function main() {
  if (process.env.ACCREDITATION_SNAPSHOT) {
    console.log(`[accreditation] ACCREDITATION_SNAPSHOT is set; using ${process.env.ACCREDITATION_SNAPSHOT}.`);
    return;
  }
  const staleArg = process.argv.find((arg) => arg.startsWith("--if-stale="));
  if (staleArg) {
    const maxAge = Number(staleArg.split("=")[1]);
    const age = snapshotAgeHours();
    if (age !== null && Number.isFinite(maxAge) && age < maxAge) {
      console.log(`[accreditation] Snapshot is ${age.toFixed(1)} h old (limit ${maxAge} h); not downloading.`);
      return;
    }
  }

  const names = Object.keys(ACCREDITATION_LISTS) as ListName[];
  const bodies = await Promise.all(names.map(download));
  const raw = Object.fromEntries(names.map((name, index) => [name, bodies[index] ?? ""])) as RawLists;

  const result = buildSnapshot(raw, new Date());
  const problems = sanityProblems(result);
  if (problems.length) throw new Error(`[accreditation] Snapshot rejected:\n  - ${problems.join("\n  - ")}`);

  mkdirSync(path.dirname(OUTPUT), { recursive: true });
  const temporary = `${OUTPUT}.tmp`;
  writeFileSync(temporary, JSON.stringify(result.snapshot));
  renameSync(temporary, OUTPUT);

  const counts = { vso: 0, attorney: 0, agent: 0 };
  for (const entry of result.snapshot.people) counts[entry.kind] += 1;
  console.log(
    `[accreditation] Wrote ${path.relative(process.cwd(), OUTPUT)}: ${counts.vso} VSO representatives, ${counts.attorney} attorneys, ` +
      `${counts.agent} claims agents, ${result.snapshot.organizations.length} organizations (${result.skipped} rows skipped).`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
