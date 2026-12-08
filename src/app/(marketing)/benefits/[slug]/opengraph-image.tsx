import { shareCard } from "@/components/visuals/share-card";
import { getGuide, GUIDES } from "@/content/guides";
import { SITE } from "@/content/site";
import { SHARE_IMAGE } from "@/services/content";

export const alt = `${SITE.name} plain-English overview of a VA benefit. ${SITE.independence}`;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.filter((guide) => guide.kind === "benefit").map((guide) => ({ slug: guide.slug }));
}

export default async function Image({ params }: { readonly params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug, "benefit");
  return shareCard({ eyebrow: "VA benefits explained", title: guide?.title ?? "VA benefits explained", subtitle: guide?.summary ?? SITE.tagline });
}
