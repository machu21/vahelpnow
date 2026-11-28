/**
 * Hero fallback: the worked example VA itself uses to explain combined ratings.
 * 50% leaves 50% "efficiency"; 30% of that remaining 50 is 15; 50 + 15 = 65, rounded to 70%.
 */
export function VaMathFigure() {
  const W = 1200;
  const bar = (x: number, width: number, fill: string) => <rect x={x} y="0" width={width} height="56" fill={fill} />;
  const scale = (pct: number) => (pct / 100) * 960;
  return (
    <svg viewBox={`0 0 ${W} 600`} className="h-full w-full" role="img" aria-label="Worked example: ratings of 50% and 30% combine to 65, which VA rounds to a 70% combined rating." preserveAspectRatio="xMidYMid slice">
      <rect width={W} height="600" fill="#0B1F3F" />
      <g fontFamily="var(--font-geist-mono), monospace" fill="#A9B4C8" fontSize="18" letterSpacing="2">
        <text x="120" y="96">HOW VA COMBINES 50% AND 30%</text>
      </g>
      <g transform="translate(120 140)">
        {bar(0, scale(50), "#FFFFFF")}
        {bar(scale(50), scale(50), "#1C3560")}
        <text x="18" y="37" fontSize="22" fontWeight="600" fill="#0B1F3F" fontFamily="var(--font-geist-sans), sans-serif">
          50% rated
        </text>
        <text x={scale(50) + 18} y="37" fontSize="22" fill="#A9B4C8" fontFamily="var(--font-geist-sans), sans-serif">
          50% remaining
        </text>
      </g>
      <g transform="translate(120 236)">
        {bar(0, scale(50), "#FFFFFF")}
        <rect x={scale(50)} y="0" width={scale(15)} height="56" fill="url(#vmf)" />
        {bar(scale(65), scale(35), "#1C3560")}
        <text x={scale(50) + 14} y="37" fontSize="22" fontWeight="600" fill="#0B1F3F" fontFamily="var(--font-geist-sans), sans-serif">
          +15
        </text>
        <text x={scale(65) + 18} y="37" fontSize="20" fill="#A9B4C8" fontFamily="var(--font-geist-sans), sans-serif">
          30% of the remaining 50
        </text>
      </g>
      <defs>
        <linearGradient id="vmf" x1="0" x2="1">
          <stop offset="0" stopColor="#F2C14E" />
          <stop offset="1" stopColor="#E3A92F" />
        </linearGradient>
      </defs>
      <g transform="translate(120 400)" fontFamily="var(--font-geist-mono), monospace">
        <text x="0" y="70" fontSize="88" fill="#FFFFFF" letterSpacing="-4">
          65
        </text>
        <text x="150" y="70" fontSize="40" fill="#A9B4C8">
          → rounds to
        </text>
        <text x="460" y="70" fontSize="88" fill="#F2C14E" letterSpacing="-4">
          70%
        </text>
      </g>
    </svg>
  );
}
