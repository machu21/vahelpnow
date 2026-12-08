import type { Metadata } from "next";
import { Geist, Geist_Mono, Libre_Franklin } from "next/font/google";
import { AdScripts } from "@/components/ads/ad-scripts";
import { Analytics } from "@/components/interactive/analytics";
import { ChatWidget } from "@/components/interactive/chat-widget";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { JsonLdScript } from "@/components/ui/json-ld";
import { SITE } from "@/content/site";
import { adsenseClient } from "@/lib/ads/config";
import { INDEXABLE_ROBOTS, SHARE_IMAGE } from "@/services/content";
import { siteJsonLd } from "@/services/structured-data";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Display face: a Franklin Gothic revival, the classic American headline type. */
const franklin = Libre_Franklin({ variable: "--font-franklin", subsets: ["latin"] });

const adsenseAccount = adsenseClient();
const searchConsole = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const bingWebmaster = process.env.NEXT_PUBLIC_BING_VERIFICATION;

/** Defaults for every page; each page sets its own title, description, canonical and share card with pageMetadata(). */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: plain-English help with VA benefits`,
    template: `%s | ${SITE.name}`,
  },
  description: `${SITE.tagline} ${SITE.independence}`,
  applicationName: SITE.name,
  robots: INDEXABLE_ROBOTS,
  openGraph: { siteName: SITE.name, locale: "en_US", type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image" },
  ...(searchConsole || bingWebmaster
    ? {
        verification: {
          ...(searchConsole ? { google: searchConsole } : {}),
          ...(bingWebmaster ? { other: { "msvalidate.01": bingWebmaster } } : {}),
        },
      }
    : {}),
  ...(adsenseAccount ? { other: { "google-adsense-account": adsenseAccount } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.language} className={`${geistSans.variable} ${geistMono.variable} ${franklin.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Analytics />
        <AdScripts />
        <ChatWidget />
        <JsonLdScript data={siteJsonLd()} />
      </body>
    </html>
  );
}
