import { describe, expect, it } from "vitest";
import { GUIDES } from "@/content/guides";
import { guidePath, isListed, isListedPath, listAllPaths, listedGuides } from "@/services/content";

/** Depth and shape every hub and guide must keep. Thin pages are what got the site refused by AdSense. */
describe("guide structure", () => {
  it.each(GUIDES.map((guide) => [guide.slug, guide] as const))("%s is a full guide, with takeaways, sections and questions", (_slug, guide) => {
    expect(guide.keyPoints.length).toBeGreaterThanOrEqual(3);
    expect(guide.keyPoints.length).toBeLessThanOrEqual(5);
    expect(guide.sections.length).toBeGreaterThanOrEqual(5);
    expect(guide.faqs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(guide.sections.map((section) => section.heading)).size).toBe(guide.sections.length);
    expect(new Set(guide.faqs.map((faq) => faq.question)).size).toBe(guide.faqs.length);
  });

  it("cites sources on every section, and lists each one at the end of the page", () => {
    for (const guide of GUIDES) {
      const listed = new Set(guide.sources.map((source) => source.url));
      for (const section of guide.sections) {
        const where = `${guide.slug} / ${section.heading}`;
        expect(section.sources.length, where).toBeGreaterThan(0);
        for (const source of section.sources) expect(listed.has(source.url), where).toBe(true);
      }
    }
  });

  it("keeps tables rectangular, with named columns and a unique name for each row", () => {
    for (const guide of GUIDES) {
      for (const { heading, table } of guide.sections) {
        if (!table) continue;
        const where = `${guide.slug} / ${heading}`;
        for (const column of table.columns) expect(column.trim(), where).not.toBe("");
        for (const row of table.rows) expect(row, where).toHaveLength(table.columns.length);
        expect(new Set(table.rows.map(([name]) => name)).size, where).toBe(table.rows.length);
      }
    }
  });

  it("only links to pages that exist on this site", () => {
    const paths = new Set(listAllPaths());
    for (const guide of GUIDES) {
      for (const section of guide.sections) for (const link of section.links ?? []) expect(paths.has(link.href), `${guide.slug} -> ${link.href}`).toBe(true);
    }
  });
});

describe("unlisted drafts", () => {
  const unlisted = GUIDES.filter((guide) => !isListed(guide));

  it("are left out of lists and links until they are reviewed", () => {
    expect(unlisted.length).toBeGreaterThan(0);
    const shown = [...listedGuides("benefit"), ...listedGuides("guide")];
    for (const guide of unlisted) {
      expect(guide.status, guide.slug).toBe("draft");
      expect(shown, guide.slug).not.toContain(guide);
      expect(isListedPath(guidePath(guide)), guide.slug).toBe(false);
    }
  });

  it("become listed once reviewed, whatever the flag says", () => {
    expect(isListed({ ...unlisted[0]!, status: "reviewed" })).toBe(true);
  });

  it("treats a path that isn't a page as not listed", () => {
    expect(isListedPath("/guides/made-up")).toBe(false);
    expect(isListedPath("/free-help")).toBe(true);
  });
});
