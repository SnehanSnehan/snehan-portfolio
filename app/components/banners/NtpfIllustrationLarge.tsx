// Larger waiting room for the detail page: a small medical cross and the wall
// clock with hour marks, then a row of chairs with one empty. Same single-accent
// silhouette style as the card banner, and no data. The clock sits near the
// middle because narrow screens only show the centre of the drawing.
const CHAIRS = [330, 406, 482, 558, 634];
const SEATED = [true, true, true, false, true];

export default function NtpfIllustrationLarge() {
  return (
    <g fill="var(--accent)">
      <rect x="60" y="200" width="680" height="7" rx="2" />

      {/* small medical cross on the wall */}
      <rect x="134" y="77" width="14" height="42" rx="3" />
      <rect x="120" y="91" width="42" height="14" rx="3" />

      {/* wall clock with hour marks at 12, 3, 6 and 9 */}
      <circle cx="252" cy="98" r="40" fill="none" stroke="var(--accent)" strokeWidth="7" />
      <rect x="249" y="64" width="6" height="10" rx="2" />
      <rect x="249" y="122" width="6" height="10" rx="2" />
      <rect x="218" y="95" width="10" height="6" rx="2" />
      <rect x="276" y="95" width="10" height="6" rx="2" />
      <g stroke="var(--accent)" strokeWidth="6" strokeLinecap="round">
        <line x1="252" y1="98" x2="252" y2="74" />
        <line x1="252" y1="98" x2="272" y2="110" />
      </g>

      {CHAIRS.map((x, i) => (
        <g key={x}>
          <g opacity="0.45">
            <rect x={x + 3} y="112" width="54" height="50" rx="6" />
            <rect x={x} y="160" width="60" height="9" rx="3" />
            <rect x={x + 6} y="169" width="6" height="31" />
            <rect x={x + 48} y="169" width="6" height="31" />
          </g>
          {SEATED[i] && (
            <g>
              <circle cx={x + 30} cy="98" r="14" />
              <path d={`M ${x + 12} 169 L ${x + 15} 126 Q ${x + 15} 116 ${x + 25} 116 L ${x + 35} 116 Q ${x + 45} 116 ${x + 45} 126 L ${x + 48} 169 Z`} />
              <rect x={x + 17} y="169" width="10" height="31" rx="3" />
              <rect x={x + 33} y="169" width="10" height="31" rx="3" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}
