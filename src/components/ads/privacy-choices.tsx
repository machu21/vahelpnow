"use client";

import { adsenseClient } from "@/lib/ads/config";

declare global {
  interface Window {
    googlefc?: { callbackQueue?: unknown[]; showRevocationMessage?: () => void };
  }
}

/** Reopens Google's consent message (AdSense "Privacy & messaging"). Shown only when ads are configured. */
export function PrivacyChoicesLink() {
  if (!adsenseClient()) return null;
  return (
    <button
      type="button"
      className="text-left uppercase hover:text-paper"
      onClick={() => {
        window.googlefc = window.googlefc ?? {};
        window.googlefc.callbackQueue = window.googlefc.callbackQueue ?? [];
        window.googlefc.callbackQueue.push(() => window.googlefc?.showRevocationMessage?.());
      }}
    >
      Privacy choices
    </button>
  );
}
