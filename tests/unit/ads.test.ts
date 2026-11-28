import { describe, expect, it } from "vitest";
import { AD_PLACEMENTS, adsenseClient, adsTxtLines, isPlacementAllowed, MAX_ADS_PER_PAGE, placementsFor, type PageType } from "@/lib/ads/config";

const PAGE_TYPES: readonly PageType[] = ["home", "benefit", "guide", "tool", "rates", "index", "trust"];

describe("ad placement policy", () => {
  it("never allows ads on trust, legal or help pages", () => {
    expect(placementsFor("trust")).toEqual([]);
  });

  it("keeps every page type at or under the per-page cap", () => {
    for (const pageType of PAGE_TYPES) expect(placementsFor(pageType).length).toBeLessThanOrEqual(MAX_ADS_PER_PAGE);
  });

  it("keeps in-article units off tool pages (no ads beside calculator controls)", () => {
    expect(isPlacementAllowed("in-article-1", "tool")).toBe(false);
    expect(isPlacementAllowed("below-content", "tool")).toBe(false);
    expect(isPlacementAllowed("below-tool", "tool")).toBe(true);
  });

  it("reserves a fixed height for every placement (zero layout shift)", () => {
    for (const spec of Object.values(AD_PLACEMENTS)) {
      expect(spec.height.mobile).toBeGreaterThanOrEqual(250);
      expect(spec.height.desktop).toBeGreaterThanOrEqual(250);
    }
  });
});

describe("AdSense configuration", () => {
  it("accepts only well-formed publisher ids", () => {
    expect(adsenseClient("ca-pub-1234567890123456")).toBe("ca-pub-1234567890123456");
    expect(adsenseClient("pub-1234567890123456")).toBeNull();
    expect(adsenseClient("ca-pub-123<script>")).toBeNull();
    expect(adsenseClient(undefined)).toBeNull();
  });

  it("builds ads.txt from the client id plus validated extra lines", () => {
    expect(adsTxtLines("ca-pub-1234567890123456", "")).toEqual(["google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0"]);
    expect(adsTxtLines(null, "mediavine.com, 123, DIRECT; not a valid line; <script>")).toEqual(["mediavine.com, 123, DIRECT"]);
    expect(adsTxtLines(null, "")).toEqual([]);
  });
});
