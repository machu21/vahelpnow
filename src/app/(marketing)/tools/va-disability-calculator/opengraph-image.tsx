import { shareCard } from "@/components/visuals/share-card";
import { SITE } from "@/content/site";
import { SHARE_IMAGE } from "@/services/content";

export const alt = `${SITE.name} VA disability calculator: combined rating and monthly payment. ${SITE.independence}`;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    eyebrow: "Free calculator",
    title: "VA disability calculator",
    subtitle: "Combine your ratings the way VA does and see the monthly payment for your household.",
  });
}
