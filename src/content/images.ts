/**
 * Image slots. Each slot renders a branded fallback until `src` points to a file in /public.
 *
 * To add a generated image:
 *   1. `npm run images:prompts` prints every prompt below with the shared art direction.
 *   2. Generate the image, export as .webp at the listed size, save to public/images/<file>.
 *   3. Set `src: "/images/<file>"` on the slot.
 */
export const ART_DIRECTION =
  "Editorial documentary photography, 35mm lens at eye level, natural window light, muted palette of charcoal, off-white and warm grey with one small amber accent object, shallow depth of field, real textures, unposed, nobody looking at the camera. No uniforms with visible insignia, rank or unit patches, no VA or government logos or seals, no flags as the main subject, no readable text or documents, no medical procedures, no illustrations or 3D renders.";

export interface ImageSlot {
  readonly src: string | null;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly file: string;
  readonly prompt: string;
}

const slot = (file: string, width: number, height: number, alt: string, prompt: string): ImageSlot => ({ src: null, file, width, height, alt, prompt });

export const IMAGES = {
  hero: slot(
    "hero-kitchen-table.webp",
    2400,
    1200,
    "A veteran in his fifties reading through paperwork at a kitchen table in morning light.",
    "Wide shot of a man in his fifties with a short grey beard sitting at a wooden kitchen table in morning light, reading through a folder of papers with a laptop open beside him, a mug in an amber glaze, calm and focused, a window behind him, a dog asleep on the floor out of focus.",
  ),
  hubDisability: slot(
    "hub-disability.webp",
    1800,
    1200,
    "A veteran and a family member going through letters together at home.",
    "Two people, a woman in her forties and her father in his seventies, sitting side by side on a sofa going through a stack of letters, natural afternoon light, warm and calm, close crop on hands and papers with faces partly visible.",
  ),
  hubHealth: slot(
    "hub-health.webp",
    1800,
    1200,
    "A veteran walking into a modern clinic building.",
    "A man in his sixties with a cane walking toward the glass entrance of a modern clinic building on an overcast morning, seen from behind at a slight angle, no signage visible.",
  ),
  hubEducation: slot(
    "hub-education.webp",
    1800,
    1200,
    "A student veteran studying in a college library.",
    "A woman in her late twenties studying at a long library table with textbooks and a laptop, an amber water bottle beside her, soft daylight, other students blurred in the background.",
  ),
  hubHousing: slot(
    "hub-housing.webp",
    1800,
    1200,
    "A couple standing on the porch of a modest house.",
    "A couple in their thirties standing on the front porch of a modest single-storey house holding a set of keys, early evening light, porch lamp with a warm amber glow, seen from the front path.",
  ),
} as const satisfies Record<string, ImageSlot>;

export type ImageSlotKey = keyof typeof IMAGES;
