/**
 * Image slots. Each slot renders a branded fallback until `src` points to a file in /public.
 *
 * To add or replace a generated image:
 *   1. `npm run images:generate -- <slot>` calls Gemini with the prompt below plus ART_DIRECTION and
 *      saves public/images/<file> at the slot size (`npm run images:prompts` prints the prompts instead).
 *   2. Look at every image before publishing: hands, faces, text, insignia.
 *   3. Add the file name to REVIEWED_FILES below.
 *
 * Every person in these images is AI-generated; the editorial policy says so. The owner chose not to caption each photo.
 */
export const ART_DIRECTION =
  "Photorealistic documentary photograph that looks like a real, unretouched photo of everyday American life: full-frame camera, 35mm or 50mm lens at eye level, natural light, true-to-life skin texture and hands, shallow depth of field, unposed, nobody looking at the camera. Warm, honest colour with a restrained Americana palette: navy blue, white and brick red with a touch of brass gold in clothing and surroundings. No military uniforms, rank, unit patches, medals or insignia; no VA, government or military logos or seals; no brand logos on clothing or devices; no readable text, documents, signs or screens; no medical procedures. An American flag may appear only small and secondary, never as the main subject. Not an illustration, painting or 3D render.";

export interface ImageSlot {
  readonly src: string | null;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly file: string;
  readonly prompt: string;
}

/**
 * Files in public/images that were generated and checked by eye. A slot renders its fallback until its
 * file is listed here; tests/unit/images.test.ts fails if a listed file is missing.
 */
export const REVIEWED_FILES: ReadonlySet<string> = new Set([
  "hero-porch.webp",
  "filing-at-home.webp",
  "free-help.webp",
  "hub-disability.webp",
  "hub-health.webp",
  "hub-education.webp",
  "hub-housing.webp",
]);

const slot = (file: string, width: number, height: number, alt: string, prompt: string): ImageSlot => ({
  src: REVIEWED_FILES.has(file) ? `/images/${file}` : null,
  file,
  width,
  height,
  alt,
  prompt,
});

export const IMAGES = {
  hero: slot(
    "hero-porch.webp",
    1600,
    2000,
    "An older veteran in a navy cap reading a letter on his front porch steps in morning light.",
    "Vertical photo. A man in his sixties with a short grey beard, wearing a plain navy baseball cap with no text or logo and a red and navy flannel shirt, sitting on the wooden steps of a modest white front porch in early morning light, reading a letter held at an angle so the text is not legible, a coffee mug beside him, a dog lying by his feet. A small American flag on a bracket by the front door hangs softly out of focus behind him. Calm, dignified, quietly hopeful.",
  ),
  filing: slot(
    "filing-at-home.webp",
    1600,
    2000,
    "A veteran making notes for his claim at a desk at home, a folded flag in a display case behind him.",
    "Vertical photo. A Latino man in his thirties in a grey henley sitting at a small wooden desk at home, laptop open with the screen facing away from the camera, a neat stack of folders beside it, writing notes with a pen, late afternoon light through window blinds. On a shelf behind him, out of focus, a folded American flag in a triangular wooden display case and a few framed family photos. Focused and steady.",
  ),
  freeHelp: slot(
    "free-help.webp",
    1800,
    1200,
    "A veteran going over paperwork with a service officer at a desk.",
    "Two people at a desk in a small community office: a woman veteran in her fifties with short silver hair wearing a navy fleece jacket, and a service officer in his forties in a white button-down shirt, looking at an open folder of papers together while he points to a page. Warm window light, a cork board and a small desk flag in the soft background, nothing legible. Friendly, patient, practical.",
  ),
  hubDisability: slot(
    "hub-disability.webp",
    1800,
    1200,
    "A veteran and his daughter going through letters together at the kitchen table.",
    "A woman in her forties and her father in his seventies, who wears a plain navy cap with no text, sitting side by side at a kitchen table going through a stack of letters, natural afternoon light, warm and calm, close crop on hands and papers with faces partly visible, a red enamel mug on the table.",
  ),
  hubHealth: slot(
    "hub-health.webp",
    1800,
    1200,
    "A veteran with a cane walking up the path to a clinic building in autumn.",
    "A man in his late sixties in a navy windbreaker walking with a cane toward the glass entrance of a modern clinic building on a clear autumn morning, seen from behind at a slight angle, trees with red and gold leaves along the path, no signage visible.",
  ),
  hubEducation: slot(
    "hub-education.webp",
    1800,
    1200,
    "A student veteran studying in a college library.",
    "A Black woman in her late twenties in a plain navy crewneck sweatshirt, hair uncovered, studying at a long library table with open textbooks and a spiral notebook, writing notes, a brass-coloured water bottle beside her, no laptop, soft daylight from tall windows, other students blurred in the background.",
  ),
  hubHousing: slot(
    "hub-housing.webp",
    1800,
    1200,
    "A veteran family in front of their new home, holding up the keys.",
    "A couple in their thirties with a young daughter standing on the front porch of a modest single-storey house with white siding, the man holding up a set of keys and smiling at his wife, a small American flag on the porch post, early evening golden light, seen from the front path.",
  ),
} as const satisfies Record<string, ImageSlot>;

export type ImageSlotKey = keyof typeof IMAGES;
