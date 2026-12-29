import { describe, expect, it } from "vitest";
import { GUIDES, publishedGuides } from "@/content/guides";
import { IMAGES } from "@/content/images";
import { CURRENT_RATES } from "@/content/rates/current";
import { REVIEWERS } from "@/content/reviewers";
import { createMemoryStore } from "@/lib/rate-limit/memory";
import { formatMistake, parseRagFile, searchEntries } from "@/lib/rag";
import { guidePath, isUnknownContentPath, listAllPaths, listPublicPaths } from "@/services/content";
import { guideJsonLd, serializeJsonLd } from "@/services/structured-data";

describe("guide content (YMYL rules)", () => {
  it("has unique slugs per kind", () => {
    for (const kind of ["benefit", "guide"] as const) {
      const slugs = GUIDES.filter((guide) => guide.kind === kind).map((guide) => guide.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("cites at least one primary source on every page, all over https to va.gov or eCFR", () => {
    for (const guide of GUIDES) {
      expect(guide.sources.length, guide.slug).toBeGreaterThan(0);
      for (const source of guide.sources) expect(source.url, guide.slug).toMatch(/^https:\/\/(www\.va\.gov|benefits\.va\.gov|www\.ecfr\.gov)\//);
    }
  });

  it("only marks a page reviewed when a known reviewer and review date are set", () => {
    const reviewerSlugs = new Set(REVIEWERS.map((reviewer) => reviewer.slug));
    for (const guide of GUIDES.filter((item) => item.status === "reviewed")) {
      expect(guide.reviewerSlug && reviewerSlugs.has(guide.reviewerSlug), guide.slug).toBe(true);
      expect(guide.reviewedOn, guide.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("states the effective date of the rate table the site currently uses", () => {
    const effective = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${CURRENT_RATES.effectiveDate}T00:00:00Z`));
    // Amounts come from CURRENT_RATES, so any date written beside them (prose, captions, examples) has to match that table.
    const texts = GUIDES.flatMap((guide) => guide.sections.flatMap((section) => [...section.paragraphs, section.table?.caption ?? "", ...(section.example?.paragraphs ?? [])]));
    const mentions = texts.flatMap((text) => [...text.matchAll(/(?:took effect on|Monthly VA rates effective|at VA rates effective) (\w+ \d{1,2}, \d{4})/g)].map((match) => match[1]));
    expect(mentions.length).toBeGreaterThanOrEqual(4);
    for (const date of mentions) expect(date).toBe(effective);
  });

  it("links related pages that exist", () => {
    const slugs = new Set(GUIDES.map((guide) => guide.slug));
    for (const guide of GUIDES) for (const slug of guide.related) expect(slugs.has(slug), `${guide.slug} -> ${slug}`).toBe(true);
  });

  it("keeps drafts out of the sitemap but routable", () => {
    const sitemap = listPublicPaths();
    const all = listAllPaths();
    for (const guide of GUIDES) {
      expect(all).toContain(guidePath(guide));
      expect(sitemap.includes(guidePath(guide))).toBe(guide.status === "reviewed");
    }
    expect(publishedGuides().every((guide) => guide.status === "reviewed")).toBe(true);
  });

  it("includes the trust pages AdSense reviewers look for in the sitemap", () => {
    for (const path of ["/about", "/editorial-policy", "/advertising-disclosure", "/privacy", "/terms", "/contact"]) expect(listPublicPaths()).toContain(path);
  });

  it("gives every image slot alt text, a unique file and a prompt", () => {
    const slots = Object.values(IMAGES);
    expect(new Set(slots.map((slot) => slot.file)).size).toBe(slots.length);
    for (const slot of slots) {
      expect(slot.alt.length).toBeGreaterThan(10);
      expect(slot.prompt.length).toBeGreaterThan(40);
      if (slot.src) expect(slot.src).toBe(`/images/${slot.file}`);
    }
  });

  it("flags unknown slugs under dynamic sections only", () => {
    expect(isUnknownContentPath("/benefits/disability-compensation")).toBe(false);
    expect(isUnknownContentPath("/guides/intent-to-file/")).toBe(false);
    expect(isUnknownContentPath("/benefits/made-up")).toBe(true);
    expect(isUnknownContentPath("/guides/made-up")).toBe(true);
    // A benefit slug under /guides is not a page.
    expect(isUnknownContentPath("/guides/disability-compensation")).toBe(true);
    expect(isUnknownContentPath("/free-help")).toBe(false);
  });

  it("escapes < in JSON-LD so content cannot close the script tag", () => {
    const guide = { ...GUIDES[0]!, title: "</script><script>alert(1)</script>" };
    expect(serializeJsonLd(guideJsonLd(guide))).not.toContain("</script>");
  });
});

describe("memory rate-limit store", () => {
  it("blocks after the limit inside a sliding window and frees up as hits age out", async () => {
    let time = 0;
    const store = createMemoryStore({ now: () => time });
    expect((await store.hit("a", 2, 1000)).allowed).toBe(true);
    time = 400;
    expect((await store.hit("a", 2, 1000)).remaining).toBe(0);
    time = 500;
    expect(await store.hit("a", 2, 1000)).toEqual({ allowed: false, remaining: 0, retryAfterSeconds: 1 });
    expect((await store.hit("b", 2, 1000)).allowed).toBe(true);
    time = 1001;
    expect((await store.hit("a", 2, 1000)).allowed).toBe(true);
  });

  it("grants one lock at a time and only the owner can release it", async () => {
    let time = 0;
    const store = createMemoryStore({ now: () => time });
    const token = await store.acquireLock("l", 100);
    expect(token).not.toBeNull();
    expect(await store.acquireLock("l", 100)).toBeNull();
    await store.releaseLock("l", "wrong-token");
    expect(await store.acquireLock("l", 100)).toBeNull();
    await store.releaseLock("l", token ?? "");
    expect(await store.acquireLock("l", 100)).not.toBeNull();
    time = 500;
    expect(await store.acquireLock("l", 100)).not.toBeNull();
  });

  it("accumulates counters until they expire", async () => {
    let time = 0;
    const store = createMemoryStore({ now: () => time });
    expect(await store.incrementBy("c", 5, 1000)).toBe(5);
    expect(await store.incrementBy("c", 3, 1000)).toBe(8);
    expect(await store.read("c")).toBe(8);
    time = 1001;
    expect(await store.read("c")).toBe(0);
  });
});

describe("rag memory", () => {
  const mistakes = [
    "# Mistakes",
    "Format: `[YYYY-MM-DD] | ...`",
    "[2026-11-26] | Front-End Engineer | booking form select | Missing label | Every select needs a visible label",
    "[2026-11-26] | Back-End Engineer | supabase insert | Unique violation surfaced to user | Map 23505 to duplicate",
  ].join("\n");

  it("parses only dated entries from mistakes.md", () => {
    const entries = parseRagFile("mistakes", mistakes);
    expect(entries).toHaveLength(2);
    expect(entries[0]?.line).toBe(3);
  });

  it("parses goals with their section heading", () => {
    const entries = parseRagFile("goals", "## Sprint 1\n- [x] Build form\n- [ ] Ship CRM sync\nnot a goal");
    expect(entries.map((entry) => entry.text)).toEqual(["Sprint 1 · - [x] Build form", "Sprint 1 · - [ ] Ship CRM sync"]);
  });

  it("parses changes by ## section", () => {
    const entries = parseRagFile("changes", "# Changes\n## ADR-1\nbody one\n## ADR-2\nbody two");
    expect(entries.map((entry) => entry.text)).toEqual(["## ADR-1\nbody one", "## ADR-2\nbody two"]);
  });

  it("ranks the relevant entry first and returns nothing for unrelated queries", () => {
    const entries = parseRagFile("mistakes", mistakes);
    expect(searchEntries(entries, "supabase 23505")[0]?.text).toContain("Unique violation");
    expect(searchEntries(entries, "kubernetes")).toEqual([]);
  });

  it("formats a mistake line and strips pipe characters from fields", () => {
    const line = formatMistake({
      agent: "Test Engineer",
      context: "a | b",
      rootCause: "cause",
      preventionRule: "rule",
      date: new Date("2026-11-26T10:00:00Z"),
    });
    expect(line).toBe("[2026-11-26] | Test Engineer | a / b | cause | rule");
  });
});
