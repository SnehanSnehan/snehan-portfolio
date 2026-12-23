// A bus stop sign, a bus and a car on one road, under a small grid of map
// cells. The cells darken towards one corner, a hint at areas that cluster with
// their neighbours. Decorative only (the banner is aria-hidden) and drawn
// without data, so nothing here reads as a figure. Windows and wheel hubs are
// cut out in the surface colour, as the other drawings stay one accent colour.
const CELL = 18;
const GAP = 4;
// Opacity of each map cell, row by row: highest in the top-right corner.
const CELLS = [
  [0.2, 0.35, 0.7, 1],
  [0.2, 0.3, 0.55, 0.85],
  [0.15, 0.2, 0.3, 0.6],
];

export default function DublinCommuteIllustration() {
  return (
    <g fill="var(--accent)">
      <rect x="40" y="124" width="320" height="4" rx="2" />

      {/* bus stop sign */}
      <rect x="70" y="58" width="4" height="66" />
      <circle cx="72" cy="46" r="15" fill="none" stroke="var(--accent)" strokeWidth="4" />
      <rect x="64" y="39" width="16" height="11" rx="2" />
      <circle cx="67" cy="52" r="2" />
      <circle cx="77" cy="52" r="2" />

      {/* bus */}
      <rect x="100" y="80" width="112" height="36" rx="6" />
      {[108, 132, 156, 180].map((x) => (
        <rect key={x} x={x} y="86" width="18" height="12" rx="2" fill="var(--surface)" />
      ))}
      <rect x="198" y="86" width="8" height="22" rx="1" fill="var(--surface)" />
      {[124, 188].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="118" r="8" />
          <circle cx={cx} cy="118" r="3" fill="var(--surface)" />
        </g>
      ))}

      {/* car */}
      <path d="M 262 116 L 262 104 Q 262 100 266 99 L 278 97 L 288 87 Q 290 85 294 85 L 318 85 Q 322 85 324 88 L 332 98 L 340 100 Q 344 101 344 105 L 344 116 Z" />
      <path d="M 283 97 L 291 89 L 304 89 L 304 97 Z" fill="var(--surface)" />
      <path d="M 308 89 L 318 89 L 325 97 L 308 97 Z" fill="var(--surface)" />
      {[280, 326].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="118" r="7" />
          <circle cx={cx} cy="118" r="2.5" fill="var(--surface)" />
        </g>
      ))}

      {/* map cells */}
      {CELLS.map((row, r) =>
        row.map((o, c) => (
          <rect
            key={`${r}-${c}`}
            x={262 + c * (CELL + GAP)}
            y={14 + r * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx="2"
            opacity={o}
          />
        ))
      )}
    </g>
  );
}
