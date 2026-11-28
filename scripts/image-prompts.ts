/**
 * Prints every image prompt with the shared art direction, ready to paste into an image generator.
 *   npm run images:prompts            all slots
 *   npm run images:prompts -- --missing  only slots without an image yet
 */
import { ART_DIRECTION, IMAGES } from "../src/content/images";

const onlyMissing = process.argv.includes("--missing");

for (const [key, slot] of Object.entries(IMAGES)) {
  if (onlyMissing && slot.src) continue;
  console.log(`\n── ${key}  →  public/images/${slot.file}  (${slot.width}×${slot.height}, aspect ${slot.width / slot.height})`);
  console.log(`${slot.prompt} ${ART_DIRECTION}`);
}
