// The heights of the noisy chart, in pixels above the trend line.
const HEIGHTS = [
  12, 20, 11, 7, 17, 19, 18, 25, 21, 33, 24, 26, 19, 24, 31, 22, 15,
  17, 26, 21, 31, 28, 38, 30, 27, 36, 40, 31, 29, 35, 27, 37, 42, 38,
];
const TOP = 48;
const POINTS = HEIGHTS.map((height, i) => `${i} ${TOP - height}`);

/**
 * "Snehan" above the headline. A noisy line chart settles into one straight trend line and
 * the name rises out of it. It plays once, in CSS only: see "The name on Home" in globals.css.
 */
export default function TrendName() {
  return (
    <p className="relative mb-3 w-fit font-display text-[60px] font-bold leading-none text-accent">
      <span className="block overflow-y-clip">
        <span className="trend-name block">Snehan</span>
      </span>
      <span aria-hidden="true" className="trend-line absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-accent" />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${HEIGHTS.length - 1} ${TOP}`}
        preserveAspectRatio="none"
        className="trend-chart absolute inset-x-0 bottom-px h-12 w-full overflow-visible"
      >
        <g className="trend-settle" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${POINTS.join("L")}`} stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          {/* Lines with no length and round ends: they stay round while the chart is squeezed flat. */}
          <path
            d={POINTS.map((point) => `M${point}h0`).join("")}
            stroke="#ffe2aa"
            strokeWidth="5"
            vectorEffect="non-scaling-stroke"
            className="trend-dots"
          />
        </g>
      </svg>
    </p>
  );
}
