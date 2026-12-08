import { AdSlot } from "@/components/ads/ad-slot";
import { BenefitCards } from "@/components/sections/benefit-cards";
import { PageIntro } from "@/components/sections/page-intro";
import { JsonLdScript } from "@/components/ui/json-ld";
import { Container, Section } from "@/components/ui/layout";
import { GUIDES } from "@/content/guides";
import { guidePath, pageMetadata } from "@/services/content";
import { collectionJsonLd } from "@/services/structured-data";

const PAGE = {
  title: "VA benefits explained",
  description: "Plain-English overviews of VA disability compensation, health care, the GI Bill and home loans, each linked to its VA.gov source.",
  path: "/benefits",
} as const;

export const metadata = pageMetadata(PAGE);

const hubs = GUIDES.filter((guide) => guide.kind === "benefit");

export default function BenefitsPage() {
  return (
    <>
      <JsonLdScript
        data={collectionJsonLd({ ...PAGE, crumbs: [{ name: "Benefits", path: PAGE.path }], items: hubs.map((guide) => ({ name: guide.title, path: guidePath(guide) })) })}
      />
      <PageIntro
        eyebrow="Benefits"
        title="What VA offers, in plain English."
        lede="Start with the benefit, then follow the guides for each step. Every page links to the VA.gov source it is based on."
      />
      <Section className="!pt-14">
        <Container>
          <BenefitCards guides={hubs} />
          <AdSlot placement="below-content" pageType="index" className="mt-16" />
        </Container>
      </Section>
    </>
  );
}
