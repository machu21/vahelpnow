import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { IMAGES, REVIEWED_FILES } from "@/content/images";

const publicDir = path.resolve(__dirname, "../../public");

describe("image slots", () => {
  it("only marks files that are slot files as reviewed", () => {
    const slotFiles = new Set(Object.values(IMAGES).map((slot) => slot.file));
    for (const file of REVIEWED_FILES) expect(slotFiles.has(file)).toBe(true);
  });

  it.each(Object.entries(IMAGES).filter(([, slot]) => slot.src))("%s points to a file at the slot size", async (_key, slot) => {
    const file = path.join(publicDir, slot.src ?? "");
    expect(existsSync(file)).toBe(true);
    const { width, height } = await sharp(file).metadata();
    expect({ width, height }).toEqual({ width: slot.width, height: slot.height });
  });
});
