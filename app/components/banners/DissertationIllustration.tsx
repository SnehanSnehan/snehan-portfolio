// Two pairs of bars, one solid and one outlined in each: uneven on the left and
// level on the right, echoing a gap between two student groups that closed.
export default function DissertationIllustration() {
  return (
    <g>
      <g fill="var(--accent)">
        <rect x="76" y="46" width="34" height="84" rx="3" />
        <rect x="238" y="56" width="34" height="74" rx="3" />
      </g>
      <g fill="none" stroke="var(--accent)" strokeWidth="4">
        <rect x="122" y="76" width="30" height="52" rx="3" />
        <rect x="284" y="58" width="30" height="70" rx="3" />
      </g>
      <line
        x1="52"
        y1="130"
        x2="350"
        y2="130"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}
