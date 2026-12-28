// A bank with columns, one customer standing by it, and three walking away
// along the road, each fainter than the last. One of the leavers is ringed, a
// hint at a model catching someone before they go. Decorative only (the banner
// is aria-hidden) and drawn without data, so nothing here reads as a figure.
// Same single-accent silhouette style as the other drawings.
const LEAVERS = [
  { x: 258, opacity: 0.85 },
  { x: 298, opacity: 0.6 },
  { x: 338, opacity: 0.35 },
];

// A person as a head and a rounded body, standing on the road at y = 124.
function Person({ x, opacity = 1 }: { x: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={x} cy="92" r="7" />
      <rect x={x - 8} y="102" width="16" height="22" rx="7" />
    </g>
  );
}

export default function BankChurnIllustration() {
  return (
    <g fill="var(--accent)">
      <rect x="40" y="124" width="320" height="4" rx="2" />

      {/* bank */}
      <path d="M 104 50 L 158 26 L 212 50 Z" />
      <circle cx="158" cy="41" r="4" fill="var(--surface)" />
      <rect x="108" y="53" width="100" height="7" rx="1.5" />
      {[116, 140, 166, 190].map((x) => (
        <rect key={x} x={x} y="62" width="10" height="52" rx="1" />
      ))}
      <rect x="104" y="114" width="108" height="10" rx="1.5" />

      {/* a customer who stays */}
      <Person x={76} />

      {/* customers leaving, with an arrow showing the way they go */}
      <path d="M 236 66 H 334" fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray="6 6" opacity="0.6" />
      <path d="M 334 59 L 346 66 L 334 73 Z" opacity="0.6" />
      {LEAVERS.map((p) => (
        <Person key={p.x} x={p.x} opacity={p.opacity} />
      ))}
      <circle cx="298" cy="104" r="25" fill="none" stroke="var(--accent)" strokeWidth="3" />
    </g>
  );
}
