import Script from "next/script";
import { adsenseClient } from "@/lib/ads/config";

/**
 * AdSense loader. With the publisher's "Privacy & messaging" consent messages turned on in AdSense,
 * this same script shows Google's certified consent tool (EEA/UK/CH) and U.S. state opt-out messages.
 */
export function AdScripts() {
  const client = adsenseClient();
  if (!client) return null;
  return (
    <Script
      id="adsense"
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`}
    />
  );
}
