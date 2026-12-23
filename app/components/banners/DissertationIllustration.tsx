// Decorative (the banner is aria-hidden), but bar heights read as data, so they
// are the dissertation's observed positive satisfaction rates, drawn from zero
// at one unit per percentage point. In each pair the solid bar is Irish and the
// outlined bar international.
const BASE = 130;
const PAIRS = [
  { x: 82, irish: 83.0, international: 77.9 }, // 2019
  { x: 244, irish: 81.5, international: 81.5 }, // 2023
];

export default function DissertationIllustration() {
  return (
    <g>
      {PAIRS.map((p, i) => (
        <g key={p.x}>
          <rect
            className="anim-bar"
            style={{ animationDelay: `${i * 0.4}s` }}
            x={p.x}
            y={BASE - p.irish}
            width="32"
            height={p.irish}
            fill="var(--accent)"
          />
          {/* inset by half the stroke, so the outline spans the same height */}
          <rect
            className="anim-bar"
            style={{ animationDelay: `${i * 0.4 + 0.12}s` }}
            x={p.x + 44}
            y={BASE - p.international + 2}
            width="28"
            height={p.international - 4}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
          />
        </g>
      ))}
      <line
        x1="52"
        y1={BASE}
        x2="350"
        y2={BASE}
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}
