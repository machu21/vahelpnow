import { notFound } from "next/navigation";
import { GuideArticle } from "@/components/sections/guide-article";
import { getGuide, GUIDES } from "@/content/guides";
import { guideMetadata } from "@/services/content";

export function generateStaticParams() {
  return GUIDES.filter((guide) => guide.kind === "guide").map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug, "guide");
  return guide ? guideMetadata(guide) : {};
}

export default async function Page({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug, "guide");
  if (!guide) notFound();
  return <GuideArticle guide={guide} />;
}
