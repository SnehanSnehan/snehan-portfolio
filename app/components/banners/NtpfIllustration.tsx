// A waiting room: a wall clock beside a row of chairs, one of them empty.
// Decorative only (the banner is aria-hidden) and drawn without data, so nothing
// here reads as a figure. Chairs sit at lower opacity so the seated people stay
// readable as silhouettes in the same single accent colour.
const CHAIRS = [140, 192, 244, 296];
const SEATED = [true, true, false, true];

export default function NtpfIllustration() {
  return (
    <g fill="var(--accent)">
      <rect x="40" y="124" width="320" height="4" rx="2" />

      {/* wall clock */}
      <circle cx="82" cy="66" r="24" fill="none" stroke="var(--accent)" strokeWidth="5" />
      <g stroke="var(--accent)" strokeWidth="4" strokeLinecap="round">
        <line className="anim-minute" x1="82" y1="66" x2="82" y2="50" />
        <line className="anim-hour" x1="82" y1="66" x2="94" y2="72" />
      </g>

      {CHAIRS.map((x, i) => (
        <g key={x}>
          <g opacity="0.45">
            <rect x={x + 2} y="70" width="36" height="32" rx="4" />
            <rect x={x} y="100" width="40" height="6" rx="2" />
            <rect x={x + 4} y="106" width="4" height="18" />
            <rect x={x + 32} y="106" width="4" height="18" />
          </g>
          {/* The empty chair's patient is only visible while the card plays. */}
          <g className={SEATED[i] ? undefined : "anim-arrive"}>
            <circle cx={x + 20} cy="62" r="9" />
            <path d={`M ${x + 8} 106 L ${x + 10} 80 Q ${x + 10} 74 ${x + 16} 74 L ${x + 24} 74 Q ${x + 30} 74 ${x + 30} 80 L ${x + 32} 106 Z`} />
            <rect x={x + 11} y="106" width="7" height="18" rx="2" />
            <rect x={x + 22} y="106" width="7" height="18" rx="2" />
          </g>
        </g>
      ))}
    </g>
  );
}
