import { shareCard } from "@/components/visuals/share-card";
import { SITE } from "@/content/site";
import { STATES, stateBySlug } from "@/content/us-states";
import { SHARE_IMAGE } from "@/services/content";

export const alt = `Find a VA-accredited representative by state on ${SITE.name}. ${SITE.independence}`;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

export function generateStaticParams() {
  return STATES.map((state) => ({ state: state.slug }));
}

/** Name only, no counts: the card must not need VA's snapshot file at request time. */
export default async function Image({ params }: { readonly params: Promise<{ state: string }> }) {
  const state = stateBySlug((await params).state);
  return shareCard({
    eyebrow: state ? `Accredited help · ${state.code}` : "Accredited help",
    title: `Accredited VA representatives in ${state?.name ?? "your state"}`,
    subtitle: "Free VSO representatives, attorneys and claims agents from VA's lists.",
  });
}
