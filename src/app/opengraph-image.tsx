import { shareCard } from "@/components/visuals/share-card";
import { SHARE_IMAGE } from "@/services/content";

export const alt = SHARE_IMAGE.alt;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

/** Default share card for every page without its own opengraph-image file. */
export default function OpengraphImage() {
  return shareCard({ title: "VA benefits, in plain English.", subtitle: "Free calculator, pay rates and step-by-step guides." });
}
