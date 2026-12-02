"use client";

import { memo, useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { useReducedMotionAfterHydration } from "../../lib/useReducedMotionAfterHydration";

// Every figure on this graphic comes from this object and nothing else.
// Source: the MSc dissertation (msc-dissertation-student-satisfaction-ireland):
//  - respondents per group and year, and their shares: Section 1 (Introduction)
//    and Figure 1 (Masters Taught cohort composition)
//  - positive satisfaction (Good or Excellent): Chapter 1 and Figure 3, by
//    domicile and year; overall rates 81.2% (2019) and 81.5% (2023): Chapter 4
//  - model: Section 5.4, Table 3 and the text after it (domicile x year
//    interaction; survey-year coefficient for Irish students)
//  - denominators: 5,272 of 7,188 answered the overall-satisfaction question in
//    2023 (Section 3.5); 9,457 respondents had an answer across both years
//    (Section 3.6), so 2019 = 9,457 - 5,272 = 4,185 of 5,745.
const FIGURES = {
  years: [2019, 2023],
  byYear: {
    2019: {
      irish: { respondents: 3695, positive: 83.0 },
      international: { respondents: 2050, positive: 77.9 },
      answered: 4185,
      overallPositive: 81.2,
    },
    2023: {
      irish: { respondents: 3448, positive: 81.5 },
      international: { respondents: 3740, positive: 81.5 },
      answered: 5272,
      overallPositive: 81.5,
    },
  },
  model: {
    interaction: { beta: 0.358, p: 0.001 },
    irishYear: { beta: -0.117, p: 0.111 },
  },
  axis: { min: 76, max: 86, ticks: [76, 78, 80, 82, 84, 86] },
} as const;

type Year = (typeof FIGURES.years)[number];
type Shown = { irish: number; intl: number; nIrish: number; nIntl: number };

const at = (y: Year): Shown => ({
  irish: FIGURES.byYear[y].irish.positive,
  intl: FIGURES.byYear[y].international.positive,
  nIrish: FIGURES.byYear[y].irish.respondents,
  nIntl: FIGURES.byYear[y].international.respondents,
});
const mix = (a: Shown, b: Shown, p: number): Shown => ({
  irish: a.irish + (b.irish - a.irish) * p,
  intl: a.intl + (b.intl - a.intl) * p,
  nIrish: a.nIrish + (b.nIrish - a.nIrish) * p,
  nIntl: a.nIntl + (b.nIntl - a.nIntl) * p,
});
const total = (y: Year) => FIGURES.byYear[y].irish.respondents + FIGURES.byYear[y].international.respondents;
const pct1 = (n: number) => n.toFixed(1);
const num = (n: number) => Math.round(n).toLocaleString("en-US");
const [FIRST, LAST] = FIGURES.years;

const describe = (y: Year) => {
  const d = FIGURES.byYear[y];
  const gap = d.irish.positive - d.international.positive;
  return (
    `Showing ${y}. Positive satisfaction: Irish ${pct1(d.irish.positive)}%, international ` +
    `${pct1(d.international.positive)}%, a gap of ${pct1(gap)} points. Respondents: Irish ` +
    `${num(d.irish.respondents)} (${pct1((100 * d.irish.respondents) / total(y))}%), international ` +
    `${num(d.international.respondents)} (${pct1((100 * d.international.respondents) / total(y))}%).`
  );
};

// ---- geometry of the dot plot (SVG user units) ----
// Narrow on purpose: on a phone this draws at about 0.85 scale, so 13-14 unit
// text stays near 12px.
const W = 340;
const H = 242;
const X0 = 104;
const X1 = 324;
const ROW_IRISH = 56;
const ROW_INTL = 146;
const BRACKET_Y = 101;
const AXIS_Y = 186;
const px = (v: number) => X0 + ((v - FIGURES.axis.min) / (FIGURES.axis.max - FIGURES.axis.min)) * (X1 - X0);

// Dot plot, not bars: the axis starts at FIGURES.axis.min, and says so. Irish is
// a filled dot and international a ring, so nothing relies on colour alone.
function DotPlot({ irish, intl }: { irish: number; intl: number }) {
  const xi = px(irish);
  const xn = px(intl);
  const left = Math.min(xi, xn);
  const right = Math.max(xi, xn);
  const gap = irish - intl;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="mx-auto h-auto w-full">
      {FIGURES.axis.ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} y1={AXIS_Y} x2={px(t)} y2={AXIS_Y + 6} stroke="var(--muted)" strokeWidth={1.5} />
          <text x={px(t)} y={AXIS_Y + 23} textAnchor="middle" fontSize={12} fill="var(--muted)">
            {t}%
          </text>
        </g>
      ))}
      <line x1={X0} y1={AXIS_Y} x2={X1} y2={AXIS_Y} stroke="var(--muted)" strokeWidth={1.5} />
      <text x={W / 2} y={AXIS_Y + 48} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
        % positive · dot plot, axis starts at {FIGURES.axis.min}%, not 0
      </text>

      {[xi, xn].map((x, i) => (
        <line key={i} x1={x} y1={(i === 0 ? ROW_IRISH : ROW_INTL) + 11} x2={x} y2={AXIS_Y} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 4" />
      ))}

      <path
        d={`M${left} ${BRACKET_Y - 5}V${BRACKET_Y + 5}M${left} ${BRACKET_Y}H${right}M${right} ${BRACKET_Y - 5}V${BRACKET_Y + 5}`}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth={2}
      />
      <text x={(left + right) / 2} y={BRACKET_Y - 12} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="var(--foreground)" className="font-display">
        Gap: {pct1(gap)} points
      </text>

      <text x={0} y={ROW_IRISH + 5} fontSize={14} fill="var(--foreground)" className="font-display">
        Irish
      </text>
      <text x={0} y={ROW_INTL + 5} fontSize={14} fill="var(--foreground)" className="font-display">
        International
      </text>
      <circle cx={xi} cy={ROW_IRISH} r={9} fill="var(--accent)" />
      <circle cx={xn} cy={ROW_INTL} r={8} fill="var(--surface)" stroke="var(--accent)" strokeWidth={3.5} />
      <text x={xi} y={ROW_IRISH - 17} textAnchor="middle" fontSize={13.5} fill="var(--foreground)">
        {pct1(irish)}%
      </text>
      <text x={xn} y={ROW_INTL - 17} textAnchor="middle" fontSize={13.5} fill="var(--foreground)">
        {pct1(intl)}%
      </text>
    </svg>
  );
}

// One stacked bar: Irish (filled) and international (outlined) share of the
// Masters Taught survey respondents. Labels sit inside, one fact per line.
// Only transforms change as it animates (a scaled fill and a shifted label), so
// nothing is re-laid-out and the page records no layout shift.
function CompositionBar({ nIrish, nIntl }: { nIrish: number; nIntl: number }) {
  const all = nIrish + nIntl;
  const pIrish = (100 * nIrish) / all;
  const pIntl = (100 * nIntl) / all;
  return (
    <div aria-hidden="true">
      <div className="relative h-[4.5rem] w-full overflow-hidden rounded-md border-2 border-accent">
        <div className="absolute inset-0 origin-left bg-accent" style={{ transform: `scaleX(${pIrish / 100})` }} />
        <div className="absolute inset-0 flex flex-col justify-center px-2 text-background">
          <span className="font-display text-sm font-semibold leading-tight">Irish</span>
          <span className="font-mono text-xs leading-tight">{num(nIrish)}</span>
          <span className="font-mono text-xs leading-tight">{pct1(pIrish)}%</span>
        </div>
        <div className="absolute inset-0" style={{ transform: `translateX(${pIrish}%)` }}>
          <div className="flex h-full flex-col justify-center px-2 text-foreground">
            <span className="font-display text-sm font-semibold leading-tight">International</span>
            <span className="font-mono text-xs leading-tight">{num(nIntl)}</span>
            <span className="font-mono text-xs leading-tight">{pct1(pIntl)}%</span>
          </div>
        </div>
      </div>
      <p className="mt-1 font-mono text-xs text-muted">{num(all)} Masters Taught respondents</p>
    </div>
  );
}

const PANEL_TITLE = "font-mono text-xs uppercase tracking-wide text-muted";

// Shown instead of the toggle when the visitor prefers reduced motion: both
// years at once, nothing moves. CSS picks it (not JavaScript), so the right one
// is on screen from the first paint.
const StaticYears = memo(function StaticYears() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {FIGURES.years.map((y) => {
        const s = at(y);
        return (
          <div key={y} className="flex flex-col gap-3">
            <h4 className="font-display text-base font-semibold text-foreground">{y}</h4>
            <p className={PANEL_TITLE}>Positive satisfaction, by domicile</p>
            <DotPlot irish={s.irish} intl={s.intl} />
            <p className={PANEL_TITLE}>Share of respondents, by domicile</p>
            <CompositionBar nIrish={s.nIrish} nIntl={s.nIntl} />
          </div>
        );
      })}
    </div>
  );
});

export default function DissertationGapExplorer() {
  const reduce = useReducedMotionAfterHydration();
  const [year, setYear] = useState<Year>(FIRST);
  const [shown, setShown] = useState<Shown>(() => at(FIRST));
  const [announce, setAnnounce] = useState("");
  const shownRef = useRef<Shown>(shown);
  const reduceRef = useRef(reduce);
  const playRef = useRef<{ stop: () => void } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const autoplayed = useRef(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  function put(v: Shown) {
    shownRef.current = v;
    setShown(v);
  }

  function moveTo(to: Year, seconds: number) {
    playRef.current?.stop();
    const from = shownRef.current;
    const target = at(to);
    playRef.current = animate(0, 1, {
      duration: seconds,
      ease: "easeInOut",
      onUpdate: (p) => put(mix(from, target, p)),
      onComplete: () => put(target),
    });
  }

  // 2019, then 2023, once, when the plot first scrolls into view. Any press of
  // a toggle button cancels it and leaves the visitor in control.
  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || autoplayed.current) return;
        autoplayed.current = true;
        io.disconnect();
        if (reduceRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timerRef.current = setTimeout(() => {
          setYear(LAST);
          moveTo(LAST, 1.4);
        }, 1100);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timerRef.current);
      playRef.current?.stop();
    };
    // moveTo only reads refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pick(y: Year) {
    autoplayed.current = true;
    clearTimeout(timerRef.current);
    setYear(y);
    setAnnounce(describe(y));
    moveTo(y, reduce ? 0.01 : 0.7);
  }

  const o = FIGURES.byYear;
  const m = FIGURES.model;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-display text-lg font-semibold text-foreground">The gap that closed</h3>
        <p className="mt-1 text-sm text-muted">
          Overall satisfaction barely moved ({pct1(o[FIRST].overallPositive)}% to {pct1(o[LAST].overallPositive)}%).
          Underneath, one gap disappeared.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="mx-auto w-full max-w-md motion-reduce:hidden">
          <div className="flex flex-wrap items-center gap-3">
            <span className={PANEL_TITLE}>Survey year</span>
            <div role="group" aria-label="Survey year" className="flex gap-2">
              {FIGURES.years.map((y) => (
                <button
                  key={y}
                  type="button"
                  aria-pressed={year === y}
                  onClick={() => pick(y)}
                  className={`min-h-11 min-w-16 rounded-full border px-4 py-1 font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    year === y ? "border-accent text-accent" : "border-border text-muted hover:border-accent/60"
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">
            {announce}
          </p>

          <div ref={anchorRef} className="mt-4 flex flex-col gap-3">
            <p className={PANEL_TITLE}>Positive satisfaction, by domicile</p>
            <DotPlot irish={shown.irish} intl={shown.intl} />
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <p className={PANEL_TITLE}>Share of respondents, by domicile</p>
            <CompositionBar nIrish={shown.nIrish} nIntl={shown.nIntl} />
          </div>
        </div>

        <div className="hidden motion-reduce:block">
          <StaticYears />
        </div>
      </div>

      <p className="text-sm text-muted">
        The interaction is statistically significant (beta = {m.interaction.beta}, p = {m.interaction.p}); the change
        among Irish students alone is not (p = {m.irishYear.p}). The dissertation does not test why the gap closed.
      </p>
      <p className="text-xs text-muted">
        Positive satisfaction means Good or Excellent, among Masters Taught survey respondents who answered the overall
        satisfaction question: {num(o[FIRST].answered)} of {num(total(FIRST))} in {FIRST} and {num(o[LAST].answered)} of{" "}
        {num(total(LAST))} in {LAST}. The bar counts all Masters Taught respondents. These are survey respondents, not
        enrolments, and the rates are unadjusted; the model also adjusts for study mode, field of study, age and gender.
      </p>

      <div className="sr-only">
        <table>
          <caption>Masters Taught survey respondents by domicile and year</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Domicile</th>
              <th scope="col">Respondents</th>
              <th scope="col">Share of respondents</th>
              <th scope="col">Positive satisfaction</th>
            </tr>
          </thead>
          <tbody>
            {FIGURES.years.flatMap((y) => [
              <tr key={`${y}-irish`}>
                <th scope="row">{y}</th>
                <td>Irish</td>
                <td>{num(o[y].irish.respondents)}</td>
                <td>{pct1((100 * o[y].irish.respondents) / total(y))}%</td>
                <td>{pct1(o[y].irish.positive)}%</td>
              </tr>,
              <tr key={`${y}-intl`}>
                <th scope="row">{y}</th>
                <td>International</td>
                <td>{num(o[y].international.respondents)}</td>
                <td>{pct1((100 * o[y].international.respondents) / total(y))}%</td>
                <td>{pct1(o[y].international.positive)}%</td>
              </tr>,
              <tr key={`${y}-all`}>
                <th scope="row">{y}</th>
                <td>All Masters Taught respondents</td>
                <td>{num(total(y))}</td>
                <td>100.0%</td>
                <td>{pct1(o[y].overallPositive)}%</td>
              </tr>,
            ])}
          </tbody>
        </table>
        <table>
          <caption>Gap in positive satisfaction, Irish minus international</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Gap in percentage points</th>
            </tr>
          </thead>
          <tbody>
            {FIGURES.years.map((y) => (
              <tr key={y}>
                <th scope="row">{y}</th>
                <td>{pct1(o[y].irish.positive - o[y].international.positive)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
