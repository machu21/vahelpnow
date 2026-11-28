import { ImageResponse } from "next/og";
import { SITE } from "@/content/site";

export const alt = `${SITE.name}: plain-English help with VA benefits. ${SITE.independence}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default share card. States independence on the card itself, since shares travel without context. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0B1F3F", color: "#FFFFFF", padding: 72, position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="56" height="48" viewBox="0 0 56 48">
            <path d="M0 0h14l20.5 33L28 44Z" fill="#FFFFFF" />
            <path d="M56 0H42L21.5 33 28 44Z" fill="#CC2A4B" />
            <polygon points="28,1 29.76,6.07 35.13,6.18 30.85,9.43 32.41,14.57 28,11.5 23.59,14.57 25.15,9.43 20.87,6.18 26.24,6.07" fill="#F2C14E" />
          </svg>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>
            VAHelp<span style={{ color: "#F2C14E" }}>Now</span>
          </div>
        </div>
        <div style={{ display: "flex", width: 72, height: 4, marginTop: 64, background: "#CC2A4B" }} />
        <div style={{ display: "flex", marginTop: 28, fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, maxWidth: 1000 }}>
          VA benefits, in plain English.
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: "rgba(255,255,255,0.75)" }}>Free calculator, pay rates and step-by-step guides.</div>
        <div style={{ display: "flex", marginTop: "auto", borderTop: "1px solid #233A60", paddingTop: 24, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>
          {SITE.independence}
        </div>
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 12, background: "repeating-linear-gradient(180deg, #B31942 0 4px, #FFFFFF 4px 8px)" }} />
      </div>
    ),
    size,
  );
}
