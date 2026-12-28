// Larger version for the detail page: a bank with columns near the middle
// (narrow screens only show the centre of the drawing), customers who stay on
// its left, and customers walking away on its right, each fainter than the last,
// under a dashed arrow. One leaver is ringed, a hint at a model catching someone
// before they go. Same single-accent silhouette style as the card banner, and no
// data.
const STAYERS = [96, 146, 196];
const LEAVERS = [
  { x: 448, opacity: 0.9 },
  { x: 508, opacity: 0.75 },
  { x: 568, opacity: 0.6 },
  { x: 628, opacity: 0.42 },
  { x: 688, opacity: 0.25 },
];

// A person as a head and a rounded body, standing on the road at y = 200.
function Person({ x, opacity = 1 }: { x: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={x} cy="146" r="11" />
      <rect x={x - 13} y="161" width="26" height="39" rx="11" />
    </g>
  );
}

export default function BankChurnIllustrationLarge() {
  return (
    <g fill="var(--accent)">
      <rect x="60" y="200" width="680" height="7" rx="2" />

      {/* bank */}
      <path d="M 236 76 L 320 38 L 404 76 Z" />
      <circle cx="320" cy="62" r="7" fill="var(--surface)" />
      <rect x="244" y="81" width="152" height="11" rx="2" />
      {[258, 294, 330, 366].map((x) => (
        <rect key={x} x={x} y="96" width="16" height="86" rx="2" />
      ))}
      <rect x="238" y="182" width="164" height="18" rx="2" />

      {/* customers who stay */}
      {STAYERS.map((x) => (
        <Person key={x} x={x} />
      ))}

      {/* customers leaving, with an arrow showing the way they go */}
      <path d="M 424 104 H 690" fill="none" stroke="var(--accent)" strokeWidth="5" strokeDasharray="10 10" opacity="0.6" />
      <path d="M 690 93 L 710 104 L 690 115 Z" opacity="0.6" />
      {LEAVERS.map((p) => (
        <Person key={p.x} x={p.x} opacity={p.opacity} />
      ))}
      <circle cx="508" cy="166" r="40" fill="none" stroke="var(--accent)" strokeWidth="4" />
    </g>
  );
}
