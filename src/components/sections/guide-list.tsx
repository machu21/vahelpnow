import Link from "next/link";
import { Arrow } from "@/components/ui/button";
import { guidePath } from "@/services/content";
import type { Guide } from "@/types/domain";

export function GuideList({ guides }: { readonly guides: readonly Guide[] }) {
  return (
    <ul className="border-t border-ink">
      {guides.map((guide, index) => (
        <li key={guide.slug} className="border-b border-hairline">
          <Link
            href={guidePath(guide)}
            className="group grid grid-cols-4 gap-x-6 gap-y-3 py-8 transition-colors hover:bg-ink hover:text-paper md:grid-cols-12 md:px-0"
          >
            <span className="col-span-1 font-mono text-sm text-mute group-hover:text-signal md:pt-1">{String(index + 1).padStart(2, "0")}</span>
            <span className="col-span-3 md:col-span-6">
              <span className="block text-2xl font-semibold tracking-[-0.025em]">{guide.title}</span>
              <span className="mt-2 block text-ink-soft group-hover:text-paper/70">{guide.summary}</span>
            </span>
            <span className="col-span-4 flex items-start justify-between gap-4 font-mono text-xs uppercase tracking-[0.1em] text-mute group-hover:text-paper/60 md:col-span-4 md:col-start-9 md:pt-2 md:pr-4">
              <span>{guide.status === "reviewed" ? "Reviewed" : "Draft, awaiting review"}</span>
              <Arrow className="transition-transform group-hover:translate-x-1 group-hover:text-signal" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
