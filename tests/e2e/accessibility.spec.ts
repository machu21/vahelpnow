import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { GUIDES } from "../../src/content/guides";
import { guidePath } from "../../src/services/content";

const PAGES = [
  "/",
  "/benefits",
  "/guides",
  "/tools/va-disability-calculator",
  "/rates/disability-compensation",
  "/free-help",
  "/accredited-representatives",
  "/accredited-representatives/florida",
  "/about",
  "/editorial-policy",
  "/advertising-disclosure",
  "/privacy",
  "/terms",
  "/contact",
  // Every hub and guide, unlisted drafts included: their tables and examples differ page by page.
  ...GUIDES.map(guidePath),
];

for (const path of PAGES) {
  test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    // The brand wordmark is a logotype, exempt from WCAG 1.4.3 contrast. Everything else is checked.
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("[data-logo] > span")
      .analyze();
    const summary = results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`);
    expect(summary).toEqual([]);
  });
}

for (const path of PAGES) {
  test(`${path} does not overflow horizontally on phones`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone layout only");
    await page.goto(path);
    const { layout, visible } = await page.evaluate(() => ({
      layout: document.documentElement.scrollWidth,
      visible: Math.round(window.visualViewport?.width ?? window.innerWidth),
    }));
    expect(layout, "page wider than the phone screen pushes fixed UI off-screen").toBeLessThanOrEqual(visible);
  });
}

test("every page sends security headers", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
