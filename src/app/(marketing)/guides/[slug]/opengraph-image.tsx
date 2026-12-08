import { shareCard } from "@/components/visuals/share-card";
import { getGuide, GUIDES } from "@/content/guides";
import { SITE } from "@/content/site";
import { SHARE_IMAGE } from "@/services/content";

export const alt = `${SITE.name} step-by-step guide to a VA benefits task. ${SITE.independence}`;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.filter((guide) => guide.kind === "guide").map((guide) => ({ slug: guide.slug }));
}

export default async function Image({ params }: { readonly params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug, "guide");
  return shareCard({ eyebrow: "Step-by-step guide", title: guide?.title ?? "VA claim guides", subtitle: guide?.summary ?? SITE.tagline });
}
