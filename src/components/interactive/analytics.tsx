"use client";

import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Delegated click tracking for any element carrying data-track-location / data-track-label. */
function AnalyticsListener() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track-location]") : null;
      if (!target) return;
      track({
        name: "cta_click",
        props: { location: target.dataset.trackLocation ?? "unknown", label: target.dataset.trackLabel ?? target.textContent?.trim() ?? "" },
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

/**
 * Consent Mode v2 defaults: storage denied in regions that require opt-in consent until Google's
 * consent tool (AdSense Privacy & messaging) records a choice. Elsewhere Google's defaults apply.
 */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
];
const CONSENT_DEFAULTS = `gtag('consent','default',${JSON.stringify({
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
  region: CONSENT_REGIONS,
  wait_for_update: 500,
})});`;

/** Loads GA4 only when NEXT_PUBLIC_GA_ID is set. Without it, events still land in window.dataLayer. */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <>
      <AnalyticsListener />
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}${CONSENT_DEFAULTS}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}
          </Script>
        </>
      ) : null}
    </>
  );
}
