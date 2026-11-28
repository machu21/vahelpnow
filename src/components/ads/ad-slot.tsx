"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AD_PLACEMENTS, adSlotId, adsenseClient, adsPreview, isPlacementAllowed, type AdPlacement, type PageType } from "@/lib/ads/config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Reserved-height, labelled ad unit. Loads the ad only when it nears the viewport.
 * Renders nothing when the placement is not allowed on this page type, or when ads are not configured
 * (unless NEXT_PUBLIC_ADS_PREVIEW=true, which shows the empty reserved box).
 */
export function AdSlot({ placement, pageType, className = "" }: { readonly placement: AdPlacement; readonly pageType: PageType; readonly className?: string }) {
  const client = adsenseClient();
  const slot = adSlotId(placement);
  const live = Boolean(client && slot);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!live || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [live]);

  useEffect(() => {
    if (!visible) return;
    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch {
      // A failed ad fill must never break the page.
    }
  }, [visible]);

  if (!isPlacementAllowed(placement, pageType) || (!live && !adsPreview())) return null;

  const { mobile, desktop } = AD_PLACEMENTS[placement].height;
  return (
    <aside aria-label="Advertisement" data-ad-placement={placement} className={`my-12 border-y border-hairline py-3 ${className}`}>
      <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-mute">Advertisement</p>
      <div
        ref={ref}
        className="relative w-full overflow-hidden bg-stone/60 [height:var(--ad-h-mobile)] md:[height:var(--ad-h-desktop)]"
        style={{ "--ad-h-mobile": `${mobile}px`, "--ad-h-desktop": `${desktop}px` } as CSSProperties}
      >
        {live && visible ? (
          <ins
            className="adsbygoogle"
            style={{ display: "block", width: "100%", height: "100%" }}
            data-ad-client={client ?? undefined}
            data-ad-slot={slot ?? undefined}
          />
        ) : null}
      </div>
    </aside>
  );
}
