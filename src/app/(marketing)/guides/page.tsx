import { AdSlot } from "@/components/ads/ad-slot";
import { GuideList } from "@/components/sections/guide-list";
import { PageIntro } from "@/components/sections/page-intro";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Section } from "@/components/ui/layout";
import { GUIDES } from "@/content/guides";
import { guidePath, pageMetadata } from "@/services/content";
import { collectionJsonLd } from "@/services/structured-data";

const PAGE = {
  title: "Step-by-step VA claim guides",
  description: "How to file a VA disability claim, use an intent to file, prepare for a C&P exam and choose a decision review.",
  path: "/guides",
} as const;

export const metadata = pageMetadata(PAGE);

const guides = GUIDES.filter((guide) => guide.kind === "guide");

export default function GuidesPage() {
  return (
    <>
      <JsonLdScript
        data={collectionJsonLd({ ...PAGE, crumbs: [{ name: "Guides", path: PAGE.path }], items: guides.map((guide) => ({ name: guide.title, path: guidePath(guide) })) })}
      />
      <PageIntro
        eyebrow="Guides"
        title="One step at a time."
        lede="Filing, exams and reviews, explained in the order you will meet them. Free accredited help is available at every step."
      />
      <Section className="!pt-14">
        <Container>
          <GuideList guides={guides} />
          <AdSlot placement="below-content" pageType="index" />
        </Container>
      </Section>
    </>
  );
}
