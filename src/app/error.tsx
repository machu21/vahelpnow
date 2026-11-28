"use client";

import Link from "next/link";
import { useEffect } from "react";
import { SITE } from "@/content/site";

export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
      <p className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-mute">
        <span aria-hidden="true" className="bg-signal-gradient block h-[2px] w-6" />
        Error
      </p>
      <h1 className="text-display mt-8 max-w-[18ch] text-5xl md:text-7xl">This page did not load.</h1>
      <p className="mt-6 max-w-[52ch] text-lg text-ink-soft">
        Something failed on our side. Try again, or email{" "}
        <a href={`mailto:${SITE.email}`} className="link-reveal font-mono text-ink">
          {SITE.email}
        </a>{" "}
        and we will reply the same business day.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={retry}
          className="bg-signal-gradient px-5 py-3.5 text-left font-semibold text-paper transition-colors hover:bg-none hover:bg-signal-deep"
        >
          Try again
        </button>
        <Link href="/" className="border border-ink px-5 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-paper">
          Back to home
        </Link>
      </div>
    </div>
  );
}
