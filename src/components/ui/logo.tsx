import Link from "next/link";

interface LogoProps {
  readonly tone?: "dark" | "light";
}

/** Points of the five-point star that sits in the notch of the V (56x48 box). */
export const LOGO_STAR = "28,1 29.76,6.07 35.13,6.18 30.85,9.43 32.41,14.57 28,11.5 23.59,14.57 25.15,9.43 20.87,6.18 26.24,6.07";

/**
 * Brand mark: a chevron V (navy and Old Glory red) with a star in the notch.
 * Original mark. Never use the VA seal, a federal seal or anything that reads as government insignia.
 */
export function LogoMark({ className = "h-6 w-7", tone = "dark" }: { readonly className?: string; readonly tone?: "dark" | "light" }) {
  const left = tone === "dark" ? "var(--color-ink)" : "var(--color-paper)";
  const star = tone === "dark" ? "var(--color-ink)" : "var(--color-star)";
  return (
    <svg viewBox="0 0 56 48" className={className} aria-hidden="true" focusable="false">
      <path d="M0 0h14l20.5 33L28 44Z" fill={left} />
      <path d="M56 0H42L21.5 33 28 44Z" fill="var(--color-signal)" />
      <polygon points={LOGO_STAR} fill={star} />
    </svg>
  );
}

export function Logo({ tone = "dark" }: LogoProps) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="VAHelpNow home" data-logo="">
      <LogoMark tone={tone} />
      {/* Wordmark is the logo (WCAG 1.4.3 logotype exemption); the link's aria-label carries the name. */}
      <span aria-hidden="true" className={`font-[family-name:var(--font-display)] text-[1.25rem] font-extrabold tracking-[-0.03em] ${tone === "dark" ? "text-ink" : "text-paper"}`}>
        VAHelp<span className={tone === "dark" ? "text-signal" : "text-star"}>Now</span>
      </span>
    </Link>
  );
}
