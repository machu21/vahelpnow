import { AdSlot } from "@/components/ads/ad-slot";
import { GuideList } from "@/components/sections/guide-list";
import { PageIntro } from "@/components/sections/page-intro";
import { Container, Section } from "@/components/ui/layout";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/services/content";

export const metadata = pageMetadata({
  title: "Step-by-step VA claim guides",
  description: "How to file a VA disability claim, use an intent to file, prepare for a C&P exam and choose a decision review.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Guides"
        title="One step at a time."
        lede="Filing, exams and reviews, explained in the order you will meet them. Free accredited help is available at every step."
      />
      <Section className="!pt-14">
        <Container>
          <GuideList guides={GUIDES.filter((guide) => guide.kind === "guide")} />
          <AdSlot placement="below-content" pageType="index" />
        </Container>
      </Section>
    </>
  );
}
