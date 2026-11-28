import type { Metadata } from "next";
import { Geist, Geist_Mono, Libre_Franklin } from "next/font/google";
import { AdScripts } from "@/components/ads/ad-scripts";
import { Analytics } from "@/components/interactive/analytics";
import { ChatWidget } from "@/components/interactive/chat-widget";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { SITE } from "@/content/site";
import { adsenseClient } from "@/lib/ads/config";
import { organizationJsonLd, serializeJsonLd } from "@/services/content";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Display face: a Franklin Gothic revival, the classic American headline type. */
const franklin = Libre_Franklin({ variable: "--font-franklin", subsets: ["latin"] });

const adsenseAccount = adsenseClient();
const searchConsole = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: plain-English help with VA benefits`,
    template: `%s | ${SITE.name}`,
  },
  description: `${SITE.tagline} ${SITE.independence}`,
  ...(searchConsole ? { verification: { google: searchConsole } } : {}),
  ...(adsenseAccount ? { other: { "google-adsense-account": adsenseAccount } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${franklin.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Analytics />
        <AdScripts />
        <ChatWidget />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }} />
      </body>
    </html>
  );
}
