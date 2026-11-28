import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findBannedPhrases } from "@/lib/copy-lint";

function collectFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return collectFiles(full);
    return /\.(tsx?|mdx?)$/.test(entry) ? [full] : [];
  });
}

describe("findBannedPhrases", () => {
  it("catches banned words and their inflections", () => {
    expect(findBannedPhrases("We elevate teams with seamless handoffs")).toEqual(["elevate", "seamless"]);
    expect(findBannedPhrases("Empowering founders")).toEqual(["empower"]);
    expect(findBannedPhrases("In today’s fast-paced world")).toEqual(["in today's fast-paced world"]);
  });

  it("passes plain operational copy", () => {
    expect(findBannedPhrases("Month-end close moved from day 19 to day 6.")).toEqual([]);
  });
});

describe("site copy", () => {
  const root = path.resolve(__dirname, "../../src");
  const files = [...collectFiles(path.join(root, "content")), ...collectFiles(path.join(root, "app")), ...collectFiles(path.join(root, "components"))];

  it.each(files.map((file) => [path.relative(root, file), file]))("%s contains no banned phrases", (_label, file) => {
    expect(findBannedPhrases(readFileSync(file, "utf8"))).toEqual([]);
  });
});
