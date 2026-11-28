import { ButtonLink } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/ui/layout";

export default function NotFound() {
  return (
    <Container className="py-24 md:py-32">
      <Eyebrow className="text-mute">404</Eyebrow>
      <h1 className="text-display mt-8 max-w-[16ch] text-5xl md:text-7xl">This page does not exist.</h1>
      <p className="mt-6 max-w-[48ch] text-lg text-ink-soft">The link may be out of date. Our benefits page lists every guide.</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/benefits">See benefits</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Home
        </ButtonLink>
      </div>
    </Container>
  );
}
