/**
 * Generates photos for the image slots in src/content/images.ts with a Gemini image model and saves
 * them to public/images/<file> as .webp, cropped to the slot size.
 *   npm run images:generate                  every slot whose file doesn't exist yet
 *   npm run images:generate -- hero filing   only these slots (replaces existing files)
 * Needs GEMINI_API_KEY (read from .env.local). Each image is a paid API call.
 * Afterwards, check every image by eye, then add its file to REVIEWED_FILES in src/content/images.ts.
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
import { z } from "zod";
import { ART_DIRECTION, IMAGES, type ImageSlotKey } from "../src/content/images";

const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3-pro-image";
const OUT_DIR = path.join(process.cwd(), "public", "images");

/** Aspect ratios the Gemini API accepts. The output is generated at the nearest one, then cropped. */
const RATIOS: Readonly<Record<string, number>> = { "1:1": 1, "2:3": 2 / 3, "3:2": 3 / 2, "3:4": 3 / 4, "4:3": 4 / 3, "9:16": 9 / 16, "16:9": 16 / 9, "21:9": 21 / 9 };

function nearestRatio(width: number, height: number): string {
  const target = width / height;
  let best = "1:1";
  for (const [name, value] of Object.entries(RATIOS)) {
    if (Math.abs(value - target) < Math.abs((RATIOS[best] ?? 1) - target)) best = name;
  }
  return best;
}

async function generate(ai: GoogleGenAI, key: ImageSlotKey): Promise<boolean> {
  const image = IMAGES[key];
  const aspectRatio = nearestRatio(image.width, image.height);
  process.stdout.write(`${key} (${aspectRatio} → ${image.width}×${image.height}) … `);
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `${image.prompt} ${ART_DIRECTION}`,
      config: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio, imageSize: "2K" } },
    });
    const data = response.candidates?.[0]?.content?.parts?.find((part) => part.inlineData?.data)?.inlineData?.data;
    if (!data) {
      console.log(`no image returned (finish reason: ${response.candidates?.[0]?.finishReason ?? "unknown"})`);
      return false;
    }
    await sharp(Buffer.from(data, "base64"))
      .resize(image.width, image.height, { fit: "cover", position: "attention" })
      .webp({ quality: 80 })
      .toFile(path.join(OUT_DIR, image.file));
    console.log(`saved public/images/${image.file}`);
    return true;
  } catch (error) {
    console.log(`failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return false;
  }
}

async function main(): Promise<number> {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // No .env.local: use the shell environment.
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set (.env.local or environment).");
    return 1;
  }

  const slotKeys = Object.keys(IMAGES) as [ImageSlotKey, ...ImageSlotKey[]];
  const requested = z.array(z.enum(slotKeys)).safeParse(process.argv.slice(2));
  if (!requested.success) {
    console.error(`Unknown slot. Choose from: ${slotKeys.join(", ")}`);
    return 1;
  }
  const targets = requested.data.length ? requested.data : slotKeys.filter((key) => !existsSync(path.join(OUT_DIR, IMAGES[key].file)));
  if (!targets.length) {
    console.log("Every slot already has a file. Name slots to regenerate them.");
    return 0;
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const ai = new GoogleGenAI({ apiKey });
  let failures = 0;
  for (const key of targets) {
    if (!(await generate(ai, key))) failures += 1;
  }
  return failures ? 1 : 0;
}

void main().then((code) => process.exit(code));
