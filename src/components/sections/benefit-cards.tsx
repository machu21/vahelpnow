import Link from "next/link";
import { Arrow } from "@/components/ui/button";
import { EditorialImage } from "@/components/ui/editorial-image";
import { Star } from "@/components/ui/layout";
import { GuideCover } from "@/components/visuals/guide-cover";
import { HUB_FACTS } from "@/content/home";
import { guidePath } from "@/services/content";
import type { Guide } from "@/types/domain";
import { CATEGORY_LABELS } from "./guide-article";

/**
 * Photo cards for benefit hubs. The title is the link; its ::after stretches over the card so the whole
 * card is clickable without reading the image and summary into the link name.
 */
export function BenefitCards({ guides }: { readonly guides: readonly Guide[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {guides.map((guide) => {
        const fact = HUB_FACTS[guide.slug];
        return (
          <li key={guide.slug} className="group relative flex flex-col border-t-4 border-signal">
            {guide.image ? (
              <EditorialImage
                slot={guide.image}
                sizes="(min-width: 1400px) 310px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                fallback={<GuideCover label={CATEGORY_LABELS[guide.category]} title={guide.title} />}
              />
            ) : null}
            <p className="mt-5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-signal">{CATEGORY_LABELS[guide.category]}</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.025em]">
              <Link href={guidePath(guide)} className="after:absolute after:inset-0 group-hover:underline">
                {guide.title}
              </Link>
            </h3>
            <p className="mt-2 text-ink-soft">{guide.summary}</p>
            {fact ? (
              <p className="mt-4 flex gap-2.5 border-t border-hairline pt-4 text-[0.95rem]">
                <Star className="mt-1.5 h-3 w-3 shrink-0 text-signal" />
                {fact}
              </p>
            ) : null}
            <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold">
              Read the guide <Arrow className="transition-transform group-hover:translate-x-1" />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
