/** Branded fallback for guide image slots until a generated photo is added. Typographic, no imagery claims. */
export function GuideCover({ label, title }: { readonly label: string; readonly title: string }) {
  const columns = Array.from({ length: 13 }, (_, i) => 40 + i * 140);
  return (
    <svg viewBox="0 0 1800 1200" className="h-full w-full" role="img" aria-label={`${label}: ${title}`} preserveAspectRatio="xMidYMid slice">
      <rect width="1800" height="1200" fill="#0B1F3F" />
      {columns.map((x) => (
        <line key={x} x1={x} x2={x} y1="0" y2="1200" stroke="#16305A" strokeWidth="2" />
      ))}
      <rect x="60" y="874" width="120" height="6" fill="#CC2A4B" />
      <rect x="60" y="886" width="120" height="6" fill="#FFFFFF" />
      <text x="60" y="960" fontSize="40" fill="#A9B4C8" letterSpacing="6" fontFamily="var(--font-geist-mono), monospace">
        {label.toUpperCase()}
      </text>
      <text x="60" y="1060" fontSize="76" fontWeight="600" fill="#FFFFFF" letterSpacing="-2" fontFamily="var(--font-geist-sans), sans-serif">
        {title.length > 38 ? `${title.slice(0, 37)}…` : title}
      </text>
    </svg>
  );
}
