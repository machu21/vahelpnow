import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Each test gets its own client IP so rate-limit state never leaks between tests or projects. */
async function isolate(page: Page) {
  const ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
}

async function openAssistant(page: Page) {
  await page.goto("/rates/disability-compensation");
  await page.getByRole("button", { name: "Ask VAHelpNow" }).click();
  const dialog = page.getByRole("dialog", { name: "Ask VAHelpNow" });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.beforeEach(async ({ page }) => isolate(page));

test("answers a suggested question with a streamed, sourced reply", async ({ page }) => {
  const dialog = await openAssistant(page);
  await dialog.getByRole("button", { name: "What is the rate for 70% with a spouse?" }).click();

  const log = dialog.getByRole("log", { name: "Conversation" });
  await expect(log).toContainText("$2,032.55", { timeout: 10_000 });
  await expect(log.getByRole("link", { name: "2027 rates" })).toHaveAttribute("href", "/rates/disability-compensation");
  await expect(dialog.getByRole("link", { name: "Open the disability calculator" })).toHaveAttribute("href", "/tools/va-disability-calculator");
});

test("typed follow-ups keep the conversation and Enter sends", async ({ page }) => {
  const dialog = await openAssistant(page);
  const input = dialog.getByLabel("Your question");
  await input.fill("How does VA combine ratings?");
  await input.press("Enter");
  await expect(dialog.getByRole("log")).toContainText("65 rounds to 70%", { timeout: 10_000 });
  await expect(input).toBeFocused();
});

test("crisis language shows the Veterans Crisis Line immediately without calling the server", async ({ page }) => {
  let chatRequests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/api/chat")) chatRequests += 1;
  });
  const dialog = await openAssistant(page);
  await expect(dialog.getByRole("link", { name: "Dial 988 then press 1" })).toHaveAttribute("href", "tel:988");
  const input = dialog.getByLabel("Your question");
  await input.fill("I don't want to live anymore");
  await input.press("Enter");
  await expect(dialog.getByRole("log")).toContainText("Dial 988 then press 1");
  await expect(dialog.getByRole("log")).toContainText("Text 838255");
  expect(chatRequests).toBe(0);
});

test("the API answers crisis language with the crisis line, even when sent directly", async ({ request, baseURL }) => {
  const response = await request.post("/api/chat", {
    headers: { origin: baseURL ?? "", "x-forwarded-for": "203.0.113.99", "content-type": "application/json" },
    data: { messages: [{ role: "user", content: "thinking about suicide" }], elapsedMs: 0 },
  });
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("Dial 988 then press 1");
});

test("Escape closes the panel and returns focus to the launcher", async ({ page }) => {
  const dialog = await openAssistant(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask VAHelpNow" })).toBeFocused();
});

test("shows the wait time and booking fallback when the server rate-limits", async ({ page }) => {
  await page.route("**/api/chat", (route) =>
    route.fulfill({
      status: 429,
      headers: { "content-type": "application/json", "retry-after": "42" },
      body: JSON.stringify({ code: "too_many_requests", message: "You are sending messages faster than we can answer.", retryAfterSeconds: 42 }),
    }),
  );
  const dialog = await openAssistant(page);
  const input = dialog.getByLabel("Your question");
  await input.fill("Hello");
  await input.press("Enter");
  const alert = dialog.getByRole("alert");
  await expect(alert).toContainText("faster than we can answer");
  await expect(alert.getByRole("link", { name: "Free help" })).toBeVisible();
  await expect(input).toHaveValue("Hello");
});

test("the API enforces the per-client burst limit", async ({ request, baseURL }) => {
  const headers = { origin: baseURL ?? "", "x-forwarded-for": "203.0.113.77", "content-type": "application/json" };
  const body = { messages: [{ role: "user", content: "price?" }], elapsedMs: 5000 };
  const statuses: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    const response = await request.post("/api/chat", { headers, data: body });
    statuses.push(response.status());
    if (response.status() === 429) {
      expect(Number(response.headers()["retry-after"])).toBeGreaterThan(0);
      break;
    }
    await response.text();
  }
  expect(statuses).toContain(429);
});

test("the API rejects cross-site requests", async ({ request }) => {
  const response = await request.post("/api/chat", {
    headers: { origin: "https://evil.example", "content-type": "application/json" },
    data: { messages: [{ role: "user", content: "hi" }], elapsedMs: 5000 },
  });
  expect(response.status()).toBe(403);
});

test("the open panel has no WCAG A/AA violations", async ({ page }) => {
  await openAssistant(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("[data-logo] > span")
    .analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

test("on phones the panel fills the screen", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile layout only");
  const dialog = await openAssistant(page);
  const box = await dialog.boundingBox();
  const viewport = page.viewportSize();
  expect(box?.width).toBe(viewport?.width);
});
