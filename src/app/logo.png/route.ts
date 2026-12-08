import { logoImage } from "@/components/visuals/share-card";
import { LOGO_SIZE } from "@/services/structured-data";

/** /logo.png: raster logo for Organization structured data (Google wants at least 112×112, raster or SVG it can index). */
export function GET() {
  return logoImage(LOGO_SIZE);
}
