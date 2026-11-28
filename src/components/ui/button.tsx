import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Arrow({ className = "" }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 ${className}`} aria-hidden="true" focusable="false">
      <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

type Variant = "primary" | "secondary" | "inverse";

const BASE =
  "group inline-flex items-center justify-between gap-6 rounded-xs px-5 py-3.5 text-[0.95rem] font-semibold tracking-[-0.01em] transition-colors duration-150";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-signal-gradient text-paper hover:bg-none hover:bg-signal-deep",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-paper",
  inverse: "border border-paper/40 text-paper hover:border-paper hover:bg-paper hover:text-ink",
};

export function buttonClasses(variant: Variant = "primary", className = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${className}`;
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  readonly variant?: Variant;
  /** Where the CTA sits (e.g. "hero"). Emits a cta_click analytics event via AnalyticsListener. */
  readonly trackLocation?: string;
  readonly className?: string;
  readonly children: ReactNode;
};

export function ButtonLink({ variant = "primary", className = "", trackLocation, children, ...props }: ButtonLinkProps) {
  const tracking = trackLocation
    ? { "data-track-location": trackLocation, "data-track-label": typeof children === "string" ? children : String(props.href) }
    : {};
  return (
    <Link className={buttonClasses(variant, className)} {...tracking} {...props}>
      <span>{children}</span>
      <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

/** Editorial text link: underline reveal and arrow shift on hover. */
export function TextLink({ className = "", children, ...props }: Omit<ComponentProps<typeof Link>, "children"> & { readonly children: ReactNode }) {
  return (
    <Link className={`group inline-flex items-center gap-2 font-semibold ${className}`} {...props}>
      <span className="link-reveal">{children}</span>
      <Arrow className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}
