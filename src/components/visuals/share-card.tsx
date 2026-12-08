import { ImageResponse } from "next/og";
import { SITE } from "@/content/site";
import { SHARE_IMAGE } from "@/services/content";

/** Brand colours for generated images (Satori cannot read CSS variables). Navy ground; red never used for text. */
const NAVY = "#0B1F3F";
const RED = "#CC2A4B";
const GOLD = "#F2C14E";
const RAISED = "#233A60";

function LogoMark({ width }: { readonly width: number }) {
  return (
    <svg width={width} height={(width * 48) / 56} viewBox="0 0 56 48">
      <path d="M0 0h14l20.5 33L28 44Z" fill="#FFFFFF" />
      <path d="M56 0H42L21.5 33 28 44Z" fill={RED} />
      <polygon points="28,1 29.76,6.07 35.13,6.18 30.85,9.43 32.41,14.57 28,11.5 23.59,14.57 25.15,9.43 20.87,6.18 26.24,6.07" fill={GOLD} />
    </svg>
  );
}

interface ShareCardInput {
  /** Short section label above the title, e.g. "Benefits" or "Accredited help · TX". */
  readonly eyebrow?: string;
  readonly title: string;
  readonly subtitle: string;
}

/**
 * 1200×630 share card for Open Graph and X. States independence on the card itself, since shares travel without context.
 * Used by every opengraph-image.tsx so all cards look the same.
 */
export function shareCard({ eyebrow, title, subtitle }: ShareCardInput): ImageResponse {
  const titleSize = title.length <= 34 ? 84 : title.length <= 60 ? 68 : 56;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: NAVY, color: "#FFFFFF", padding: 72, position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <LogoMark width={56} />
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>
            VAHelp<span style={{ color: GOLD }}>Now</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 56 }}>
          <div style={{ display: "flex", width: 72, height: 4, background: RED }} />
          {eyebrow ? <div style={{ display: "flex", fontSize: 24, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.75)" }}>{eyebrow}</div> : null}
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: titleSize, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.04, maxWidth: 1040 }}>{title}</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: "rgba(255,255,255,0.75)", maxWidth: 1040 }}>{subtitle}</div>
        <div style={{ display: "flex", marginTop: "auto", borderTop: `1px solid ${RAISED}`, paddingTop: 24, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>
          {SITE.independence}
        </div>
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 12, background: "repeating-linear-gradient(180deg, #B31942 0 4px, #FFFFFF 4px 8px)" }} />
      </div>
    ),
    { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height },
  );
}

/** Square raster logo (navy tile), for Organization `logo` in structured data and the Apple touch icon. */
export function logoImage(size: number): ImageResponse {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: NAVY }}>
        <LogoMark width={Math.round(size * 0.78)} />
      </div>
    ),
    { width: size, height: size },
  );
}
