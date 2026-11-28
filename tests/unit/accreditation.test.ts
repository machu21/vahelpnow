import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { normaliseStateCode, stateBySlug, STATES } from "@/content/us-states";
import { accreditationSnapshotSchema } from "@/lib/schemas";
import {
  AccreditationParseError,
  buildSnapshot,
  decodeWindows1252,
  normalisePhone,
  normaliseUsDate,
  normaliseZip,
  parseTable,
  sanityProblems,
  type RawLists,
} from "@/services/accreditation/parse";
import { isUnknownContentPath, listPublicPaths } from "@/services/content";

vi.mock("server-only", () => ({}));

const table = (headers: readonly string[], rows: readonly (readonly string[])[]) =>
  `<HTML><BODY><TABLE><TR>${headers.map((h) => `<td>${h}</td>`).join("")}</TR>\r\n${rows
    .map((row) => `<TR>\r\n${row.map((cell) => `   <TD>${cell}</TD>`).join("\r\n")}\r\n</TR>`)
    .join("\r\n")}</TABLE></BODY></HTML>`;

const PAID = ["Last Name", "First Name", "Date Accredited", "Registration Num", "POA Code", "City", "State", "Zip", "Phone"];
const REPS = ["Last Name", "First Name", "Registration Num", "City", "State", "Zip", "Phone"];
const ORGS = ["Organization Name", "POA", "Org Phone", "Org City", "Org State", "Representative", "Rep City", "Rep State", "Rep Zip", "Registration Num"];

const RAW: RawLists = {
  attorney: table(PAID, [["Watson", "Matt", "11/24/2025", "60321", "KSF", "Las Cruces", "NM", "'88001", "575-636-3504"]]),
  agent: table(PAID, [["Abbott", "Drew", "11/1/2022", "53239", "IVW", "Providence", "ri", "'02903", ""]]),
  vso: table(REPS, [
    ["Abel", "Jami", "102", "Painesville", "OH", "'44077-0490", "(440) 350-2904"],
    ["O’Donnell", "Caroline", "555", "Erie", "Costa Rica", "'16501", ""],
    ["Abel", "Duplicate", "102", "Painesville", "OH", "'44077", ""],
  ]),
  organizations: table(ORGS, [
    ["American Legion", "'074", "202-861-2700", "Washington", "DC", "Abel, Jami", "Painesville", "OH", "'44077", "102"],
    ["Veterans of Foreign Wars", "'083", "", "Kansas City", "MO", "Abel, Jami", "Painesville", "OH", "'44077", "102"],
    ["Veterans &amp; Families", "'J3C", "", "", "", "Someone, Else", "", "", "", "999"],
  ]),
};

describe("VA accreditation parsing", () => {
  it("decodes Windows-1252 bytes such as the curly apostrophe VA uses in names", () => {
    expect(decodeWindows1252(new Uint8Array([0x4f, 0x92, 0x44]))).toBe("O’D");
  });

  it("normalises VA's Excel-style values", () => {
    expect(normaliseZip("'44077-0490")).toBe("44077");
    expect(normaliseZip("'K1A")).toBeNull();
    expect(normalisePhone("(440) 350-2904")).toBe("440-350-2904");
    expect(normalisePhone("1-800-827-1000")).toBe("800-827-1000");
    expect(normalisePhone("+63 2 8528 2500")).toBe("+63 2 8528 2500");
    expect(normalisePhone("  ")).toBeNull();
    expect(normaliseUsDate("11/1/2022")).toBe("2022-11-01");
    expect(normaliseUsDate("2/30/2022")).toBeNull();
    expect(normaliseStateCode(" tx ")).toBe("TX");
    expect(normaliseStateCode("Costa Rica")).toBeNull();
    expect(normaliseStateCode("AE")).toBeNull();
  });

  it("fails loudly when VA changes the columns", () => {
    expect(() => parseTable(table(["Last Name", "First Name"], []), "vso")).toThrow(AccreditationParseError);
  });

  it("joins representatives to organizations and keeps only what VA lists", () => {
    const { snapshot, skipped } = buildSnapshot(RAW, new Date("2026-11-28T11:00:00Z"));
    expect(skipped).toBe(1); // duplicate registration number
    expect(accreditationSnapshotSchema.parse(snapshot)).toBeTruthy();

    const abel = snapshot.people.find((entry) => entry.id === "102");
    expect(abel).toMatchObject({ kind: "vso", state: "OH", zip: "44077", phone: "440-350-2904", accreditedOn: null, organizations: ["074", "083"] });

    const odonnell = snapshot.people.find((entry) => entry.id === "555");
    expect(odonnell).toMatchObject({ lastName: "O’Donnell", state: null, phone: null, organizations: [] });

    expect(snapshot.people.find((entry) => entry.kind === "agent")).toMatchObject({ state: "RI", accreditedOn: "2022-11-01", organizations: [] });
    expect(snapshot.organizations.map((org) => org.name)).toEqual(["American Legion", "Veterans & Families", "Veterans of Foreign Wars"]);
  });

  it("rejects snapshots that look truncated", () => {
    expect(sanityProblems(buildSnapshot(RAW, new Date())).length).toBeGreaterThan(0);
  });
});

describe("directory routes", () => {
  it("gives every state and territory a unique slug and a sitemap entry", () => {
    expect(new Set(STATES.map((state) => state.slug)).size).toBe(STATES.length);
    expect(stateBySlug("district-of-columbia")?.code).toBe("DC");
    const paths = listPublicPaths();
    expect(paths).toContain("/accredited-representatives");
    expect(paths).toContain("/accredited-representatives/florida");
  });

  it("404s unknown state slugs", () => {
    expect(isUnknownContentPath("/accredited-representatives/texas")).toBe(false);
    expect(isUnknownContentPath("/accredited-representatives/atlantis")).toBe(true);
    expect(isUnknownContentPath("/accredited-representatives/tx")).toBe(true);
  });
});

describe("directory fixture and loader", () => {
  it("the E2E fixture is valid, marked sample, and uses fictional 555-01xx numbers", () => {
    const fixture = accreditationSnapshotSchema.parse(JSON.parse(readFileSync(path.resolve("tests/fixtures/accreditation-snapshot.json"), "utf8")));
    expect(fixture.sample).toBe(true);
    for (const phone of [...fixture.people, ...fixture.organizations].map((entry) => entry.phone).filter(Boolean)) {
      expect(phone).toMatch(/^555-555-01\d\d$/);
    }
  });

  it("groups a state's listings and refuses sample data on production deployments", async () => {
    vi.stubEnv("ACCREDITATION_SNAPSHOT", "tests/fixtures/accreditation-snapshot.json");
    vi.resetModules();
    const directory = await import("@/services/accreditation/directory");
    const florida = directory.stateDirectory("FL");
    expect(florida.counts).toEqual({ vso: 4, attorney: 1, agent: 1 });
    expect(florida.rows[0]?.kind).toBe("vso");
    // S01 and S02 both have two Florida reps; ties sort by organization name.
    expect(florida.organizations.map((org) => [org.poa, org.representatives])).toEqual([["S02", 2], ["S01", 2], ["S03", 1]]);
    expect(florida.topCities[0]).toEqual({ city: "Orlando", listings: 3 });
    expect(directory.directoryMeta().unplaced).toBe(1);
    expect(directory.cityLabel("SAN ANTONIO")).toBe("San Antonio");
    expect(directory.cityLabel("McAllen")).toBe("McAllen");

    vi.stubEnv("VERCEL_ENV", "production");
    vi.resetModules();
    const production = await import("@/services/accreditation/directory");
    expect(() => production.loadSnapshot()).toThrow(/sample/);
    vi.unstubAllEnvs();
  });
});

describe("proxy 404s", () => {
  it("rewrites unknown slugs to a path no route serves (not /404, which Vercel returns with a 200)", async () => {
    const { proxy, UNMATCHED_PATH } = await import("@/proxy");
    const { NextRequest } = await import("next/server");
    expect(UNMATCHED_PATH).not.toBe("/404");
    expect(listPublicPaths()).not.toContain(UNMATCHED_PATH);
    for (const path of ["/guides/nope", "/benefits/nope", "/accredited-representatives/atlantis"]) {
      const response = proxy(new NextRequest(`https://example.test${path}`));
      expect(response.headers.get("x-middleware-rewrite"), path).toBe(`https://example.test${UNMATCHED_PATH}`);
    }
    expect(proxy(new NextRequest("https://example.test/accredited-representatives/texas")).headers.get("x-middleware-rewrite")).toBeNull();
  });
});
