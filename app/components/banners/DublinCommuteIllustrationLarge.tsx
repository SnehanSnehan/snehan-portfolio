// Larger version for the detail page: a bus stop sign and a bus near the
// middle (narrow screens only show the centre of the drawing), a car further
// along the road, and a wider grid of map cells that darken towards one side,
// a hint at neighbouring areas that cluster. Same single-accent silhouette
// style as the card banner, and no data.
const CELL = 20;
const GAP = 5;
const COLS = 8;
const ROWS = 3;
// Opacity rises from left to right and from the bottom row to the top row.
const cellOpacity = (r: number, c: number) => Math.min(1, 0.12 + (c / (COLS - 1)) * 0.7 + ((ROWS - 1 - r) / (ROWS - 1)) * 0.18);

export default function DublinCommuteIllustrationLarge() {
  return (
    <g fill="var(--accent)">
      <rect x="60" y="200" width="680" height="7" rx="2" />

      {/* map cells, top left */}
      {Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => (
          <rect
            key={`${r}-${c}`}
            x={60 + c * (CELL + GAP)}
            y={40 + r * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx="3"
            opacity={cellOpacity(r, c)}
          />
        ))
      )}

      {/* bus stop sign */}
      <rect x="296" y="96" width="6" height="104" />
      <circle cx="299" cy="76" r="24" fill="none" stroke="var(--accent)" strokeWidth="6" />
      <rect x="286" y="65" width="26" height="17" rx="3" />
      <circle cx="291" cy="86" r="3" />
      <circle cx="307" cy="86" r="3" />

      {/* bus */}
      <rect x="340" y="124" width="190" height="60" rx="9" />
      {[352, 392, 432, 472].map((x) => (
        <rect key={x} x={x} y="134" width="30" height="20" rx="3" fill="var(--surface)" />
      ))}
      <rect x="510" y="134" width="13" height="38" rx="2" fill="var(--surface)" />
      {[378, 488].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="186" r="13" />
          <circle cx={cx} cy="186" r="5" fill="var(--surface)" />
        </g>
      ))}

      {/* car */}
      <path d="M 580 186 L 580 166 Q 580 160 586 159 L 606 155 L 622 140 Q 625 137 631 137 L 668 137 Q 674 137 677 141 L 690 156 L 703 159 Q 709 160 709 166 L 709 186 Z" />
      <path d="M 614 156 L 627 143 L 647 143 L 647 156 Z" fill="var(--surface)" />
      <path d="M 653 143 L 669 143 L 680 156 L 653 156 Z" fill="var(--surface)" />
      {[608, 682].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="188" r="11" />
          <circle cx={cx} cy="188" r="4" fill="var(--surface)" />
        </g>
      ))}
    </g>
  );
}
