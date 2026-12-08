import { shareCard } from "@/components/visuals/share-card";
import { CURRENT_RATES } from "@/content/rates/current";
import { SITE } from "@/content/site";
import { formatDate, SHARE_IMAGE } from "@/services/content";

export const alt = `${CURRENT_RATES.year} VA disability compensation rates on ${SITE.name}. ${SITE.independence}`;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    eyebrow: "Pay rates",
    title: `${CURRENT_RATES.year} VA disability pay rates`,
    subtitle: `Monthly amounts by rating and dependents, effective ${formatDate(CURRENT_RATES.effectiveDate)}, from VA's published table.`,
  });
}
