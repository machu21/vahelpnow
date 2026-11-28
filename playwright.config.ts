import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Builds with ad preview on so placements and reserved space are testable before AdSense approval.
    command: `npm run build && npm run start -- -p ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
    timeout: 300_000,
    // Directory pages build from invented people, never VA's real lists.
    env: { RATE_LIMIT_DISABLED: "true", CHAT_PROVIDER: "mock", NEXT_PUBLIC_ADS_PREVIEW: "true", ACCREDITATION_SNAPSHOT: "tests/fixtures/accreditation-snapshot.json" },
  },
});
