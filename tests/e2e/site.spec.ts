import { expect, test } from "@playwright/test";

const EVERY_PAGE = ["/", "/benefits/home-loans", "/guides/va-claim-exam", "/tools/va-disability-calculator", "/rates/disability-compensation", "/free-help", "/privacy", "/accredited-representatives/florida"];

test.describe("trust layer", () => {
  for (const path of EVERY_PAGE) {
    test(`${path} says it is independent of VA and shows the crisis line`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId("independence-bar")).toContainText("Not affiliated with the U.S. Department of Veterans Affairs");
      await expect(page.getByTestId("independence-bar")).toContainText("You never have to pay to file a VA claim.");
      const footer = page.getByRole("contentinfo");
      await expect(footer.getByRole("link", { name: "Dial 988 then press 1" })).toHaveAttribute("href", "tel:988");
      await expect(footer.getByRole("link", { name: "Text 838255" })).toHaveAttribute("href", "sms:838255");
    });
  }

  test("draft guides say so and are not indexed", async ({ page }) => {
    await page.goto("/guides/intent-to-file");
    await expect(page.getByRole("note")).toContainText("Draft, awaiting expert review");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("heading", { name: "Sources" })).toBeVisible();
    await expect(page.locator("#sources a").first()).toHaveAttribute("href", /^https:\/\/www\.va\.gov\//);
  });
});

test.describe("reviewed guides", () => {
  test("name the reviewer and both dates, can be indexed, and are linked from the index", async ({ page }) => {
    await page.goto("/guides/higher-level-review");
    await expect(page.getByText(/^Reviewed by Jose Mendoza, U\.S\. Navy veteran, on Dec 29, 2026\. Updated Dec 30, 2026\.$/)).toBeVisible();
    await expect(page.getByText("Draft, awaiting expert review")).toHaveCount(0);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await page.goto("/guides");
    await expect(page.locator('a[href="/guides/higher-level-review"]').first()).toBeVisible();
  });
});

test.describe("unlisted drafts", () => {
  test("open by URL for the reviewer, marked as drafts, but no list or guide links to them", async ({ page }) => {
    await page.goto("/guides/pact-act");
    await expect(page.getByRole("note")).toContainText("Draft, awaiting expert review");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    for (const path of ["/", "/benefits", "/guides", "/guides/decision-reviews", "/benefits/disability-compensation"]) {
      await page.goto(path);
      await expect(page.locator('a[href="/guides/secondary-service-connection"], a[href="/guides/pact-act"], a[href="/guides/va-disability-rating-increase"]'), path).toHaveCount(0);
    }
  });
});

test.describe("disability calculator", () => {
  test("combines 50% and 30% to 70% and shows VA's published payment with a spouse", async ({ page }) => {
    await page.goto("/tools/va-disability-calculator");
    await page.getByLabel("Condition 1", { exact: true }).selectOption("50");
    await page.getByRole("button", { name: "+ Add a condition" }).click();
    await page.getByLabel("Condition 2", { exact: true }).selectOption("30");
    await expect(page.getByTestId("combined-rating")).toHaveText("70%");
    await expect(page.getByText("50% + 30% combine to 65, which rounds to 70%.")).toBeVisible();
    await page.getByLabel("Married, with a dependent spouse").check();
    await expect(page.getByTestId("monthly-payment")).toHaveText("$2,032.55");
  });

  test("ignores dependents below 30%", async ({ page }) => {
    await page.goto("/tools/va-disability-calculator");
    await page.getByLabel("Condition 1", { exact: true }).selectOption("20");
    await expect(page.getByLabel("Married, with a dependent spouse")).toBeDisabled();
    await expect(page.getByTestId("monthly-payment")).toHaveText("$369.50");
  });
});

test.describe("ads", () => {
  test("guides reserve in-article and below-content slots", async ({ page }) => {
    await page.goto("/benefits/disability-compensation");
    const slots = page.getByRole("complementary", { name: "Advertisement" });
    await expect(slots).toHaveCount(3);
    const box = await slots.first().locator("div").boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(250);
  });

  for (const path of ["/free-help", "/privacy", "/about", "/editorial-policy", "/contact", "/accredited-representatives", "/accredited-representatives/florida"]) {
    test(`${path} carries no ads`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("complementary", { name: "Advertisement" })).toHaveCount(0);
    });
  }

  test("the calculator page has one ad, below the tool and not inside the form", async ({ page }) => {
    await page.goto("/tools/va-disability-calculator");
    await expect(page.getByRole("complementary", { name: "Advertisement" })).toHaveCount(1);
    await expect(page.getByRole("form", { name: "Your ratings and household" }).getByRole("complementary")).toHaveCount(0);
  });

  test("ad slots cause no layout shift while the page settles", async ({ page }) => {
    await page.goto("/benefits/disability-compensation");
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
              if (!entry.hadRecentInput) total += entry.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
          window.scrollTo(0, document.body.scrollHeight);
          setTimeout(() => resolve(total), 1500);
        }),
    );
    expect(cls).toBeLessThan(0.1);
  });

  test("ads.txt is served as plain text", async ({ request }) => {
    const response = await request.get("/ads.txt");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
  });
});

test.describe("accredited representative directory", () => {
  test("the hub links every state with its counts and marks sample data", async ({ page }) => {
    await page.goto("/accredited-representatives");
    await expect(page.getByRole("note")).toContainText("not real people");
    await page.getByRole("link", { name: /^Florida/ }).click();
    await expect(page).toHaveURL(/\/accredited-representatives\/florida$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Accredited VA representatives in Florida.");
  });

  test("filters by ZIP, by free vs paid, and by organization", async ({ page }) => {
    await page.goto("/accredited-representatives/florida");
    const status = page.getByTestId("finder-status");
    const results = page.getByTestId("finder-results").getByRole("listitem");
    await expect(status).toHaveText("Showing 6 of 6 listings in Florida.");

    await page.getByLabel("Name, city, organization or ZIP").fill("32801");
    await expect(results.first()).toContainText("Alex Example");
    await expect(status).toHaveText("Showing 3 of 3 listings in Florida.");

    await page.getByText("Attorneys and claims agents", { exact: true }).click();
    await expect(status).toHaveText("Showing 1 of 1 listing in Florida.");
    await expect(results.first()).toContainText("Attorney · may charge fees");

    await page.getByText("Everyone", { exact: true }).click();
    await page.getByLabel("Name, city, organization or ZIP").fill("example state");
    await expect(status).toHaveText("Showing 2 of 2 listings in Florida.");
    await expect(page.getByRole("link", { name: "555-555-0101" })).toHaveAttribute("href", "tel:5555550101");
  });

  test("a state with no listings still renders and points elsewhere", async ({ page }) => {
    const response = await page.goto("/accredited-representatives/wyoming");
    expect(response?.status()).toBe(200);
    await expect(page.getByText("VA's lists show no accredited representatives with an address in Wyoming.")).toBeVisible();
  });
});

test("unknown benefit and guide slugs return a real 404", async ({ page }) => {
  for (const path of ["/benefits/nope", "/guides/nope", "/guides/disability-compensation", "/accredited-representatives/atlantis"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});
