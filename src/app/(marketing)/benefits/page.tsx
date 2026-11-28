import { AdSlot } from "@/components/ads/ad-slot";
import { GuideList } from "@/components/sections/guide-list";
import { PageIntro } from "@/components/sections/page-intro";
import { Container, Section } from "@/components/ui/layout";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/services/content";

export const metadata = pageMetadata({
  title: "VA benefits explained",
  description: "Plain-English overviews of VA disability compensation, health care, the GI Bill and home loans, each linked to its VA.gov source.",
  path: "/benefits",
});

export default function BenefitsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Benefits"
        title="What VA offers, in plain English."
        lede="Start with the benefit, then follow the guides for each step. Every page links to the VA.gov source it is based on."
      />
      <Section className="!pt-14">
        <Container>
          <GuideList guides={GUIDES.filter((guide) => guide.kind === "benefit")} />
          <AdSlot placement="below-content" pageType="index" />
        </Container>
      </Section>
    </>
  );
}
