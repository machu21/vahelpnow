import { adsTxtLines } from "@/lib/ads/config";

/** /ads.txt: authorised digital sellers. AdSense line from NEXT_PUBLIC_ADSENSE_CLIENT, extras from ADS_TXT_EXTRA. */
export function GET() {
  const lines = adsTxtLines();
  return new Response(lines.length ? `${lines.join("\n")}\n` : "# No authorised sellers configured yet.\n", {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
