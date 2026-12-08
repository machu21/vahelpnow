import { logoImage } from "@/components/visuals/share-card";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS; the browser tab keeps icon.svg. */
export default function AppleIcon() {
  return logoImage(size.width);
}
