import { describe, expect, it } from "vitest";
import { GUIDES } from "@/content/guides";
import { CLAIM_STEPS, HOME_FAQS, HUB_FACTS, KEY_NUMBERS } from "@/content/home";

const allSourceUrls = new Set(GUIDES.flatMap((guide) => guide.sources.map((source) => source.url)));

describe("homepage summaries", () => {
  it("cite a source the linked guide also lists", () => {
    for (const step of CLAIM_STEPS) {
      expect(step.guide.sources.map((source) => source.url)).toContain(step.source.url);
    }
  });

  it("cite only VA.gov sources used by a guide", () => {
    for (const item of KEY_NUMBERS) {
      if (item.source) expect(allSourceUrls.has(item.source.url)).toBe(true);
      else expect(item.tel).toMatch(/^tel:\d+$/);
    }
  });

  it("quote FAQs word for word from the guides", () => {
    expect(HOME_FAQS).toHaveLength(7);
    for (const faq of HOME_FAQS) {
      expect(faq.guide.faqs).toContainEqual({ question: faq.question, answer: faq.answer });
    }
  });

  it("has a fact for every benefit hub and no others", () => {
    const hubs = GUIDES.filter((guide) => guide.kind === "benefit").map((guide) => guide.slug);
    expect(Object.keys(HUB_FACTS).sort()).toEqual([...hubs].sort());
  });
});
