"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { animate } from "framer-motion";
import { useReducedMotionAfterHydration } from "../../lib/useReducedMotionAfterHydration";
import { NTPF_DATA } from "../../lib/ntpfData";

// Every figure on this graphic comes from NTPF_DATA (app/lib/ntpfData.ts), which
// scripts/generate-ntpf-data.mjs generates from the NTPF open-data CSVs. Nothing
// below is a hand-typed number: totals, shares, growth, the index and even the
// axis range are worked out from it.
// The monthly lines use the hospital files and the specialty bars the specialty
// files; NTPF's two files differ by a few people for the same date.
const MONTHS = NTPF_DATA.months;
const SPECIALTIES = NTPF_DATA.topLongWaitSpecialties;
const FIRST = MONTHS[0];
const LAST_I = MONTHS.length - 1;
const LAST = MONTHS[LAST_I];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const monthName = (ym: string) => `${MONTH_NAMES[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
const dateName = (ymd: string) => `${Number(ymd.slice(8, 10))} ${monthName(ymd)}`;
const num = (n: number) => Math.round(n).toLocaleString("en-US");
const share = (part: number, whole: number) => ((100 * part) / whole).toFixed(1);
const growth = (from: number, to: number) => (100 * (to - from)) / from;
const signed = (pct: number) => `${pct < 0 ? "-" : "+"}${Math.abs(pct).toFixed(1)}%`;

// Index: January 2024 = 100 for each line.
const idxAll = (i: number) => (100 * MONTHS[i].waiting) / FIRST.waiting;
const idxLong = (i: number) => (100 * MONTHS[i].over18) / FIRST.over18;
const ALL_IDX = MONTHS.flatMap((_, i) => [idxAll(i), idxLong(i)]);
const Y_MIN = Math.floor(Math.min(...ALL_IDX) / 10) * 10;
const Y_MAX = Math.ceil(Math.max(...ALL_IDX) / 10) * 10;
const TICKS = Array.from({ length: (Y_MAX - Y_MIN) / 10 + 1 }, (_, k) => Y_MIN + 10 * k);
const YEAR_STARTS = MONTHS.map((m, i) => ({ i, year: m.month.slice(0, 4) })).filter((_, i) => MONTHS[i].month.endsWith("-01"));

const GROWTH_ALL = growth(FIRST.waiting, LAST.waiting);
const GROWTH_LONG = growth(FIRST.over18, LAST.over18);

// ---- chart geometry ----
// The lines are drawn in a 100 x 100 SVG stretched to the plot (strokes keep
// their width), and every label is HTML on top, so text stays its real size on
// a phone and on a desktop.
const PLOT_H = 220; // px
const xPct = (i: number) => (100 * i) / LAST_I;
const yPct = (v: number) => (100 * (Y_MAX - v)) / (Y_MAX - Y_MIN);
const points = (f: (i: number) => number) => MONTHS.map((_, i) => `${xPct(i)},${yPct(f(i))}`).join(" ");
const POINTS_ALL = points(idxAll);
const POINTS_LONG = points(idxLong);

// Direct labels at the right-hand end of each line, pushed apart if they would overlap.
const LABEL_GAP = 46; // px, room for a label of up to three lines
const END_Y = (() => {
  let long = (yPct(idxLong(LAST_I)) / 100) * PLOT_H;
  let all = (yPct(idxAll(LAST_I)) / 100) * PLOT_H;
  const upper = Math.min(long, all);
  const lower = Math.max(long, all);
  if (lower - upper < LABEL_GAP) {
    const mid = (upper + lower) / 2;
    const [a, b] = [mid - LABEL_GAP / 2, mid + LABEL_GAP / 2];
    [long, all] = long <= all ? [a, b] : [b, a];
  }
  return { long, all };
})();

const describe = (i: number) => {
  const m = MONTHS[i];
  return (
    `${monthName(m.month)}: ${num(m.waiting)} people waiting, ${num(m.over18)} of them for over 18 months ` +
    `(${share(m.over18, m.waiting)}%).`
  );
};

const PANEL_TITLE = "font-mono text-xs uppercase tracking-wide text-muted";
// Fades in once the lines have drawn; with reduced motion CSS keeps it visible.
const AFTER_DRAW = "transition-opacity duration-300 motion-reduce:opacity-100!";

// A number that counts up while the lines draw. Both texts are rendered and CSS
// picks which one is seen, so the server and client markup match and reduced
// motion shows the final text from the first paint. Screen readers only get the
// final text.
function CountingValue({ value, progress }: { value: number; progress: number }) {
  return (
    <>
      <span aria-hidden="true" className="motion-reduce:hidden">
        {signed(value * progress)}
      </span>
      <span className="sr-only select-none motion-reduce:not-sr-only motion-reduce:select-auto">{signed(value)}</span>
    </>
  );
}

function LineSwatch({ long }: { long?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-5 shrink-0 rounded-full ${long ? "h-[3px] bg-accent" : "h-0.5 bg-muted"}`}
    />
  );
}

export default function NtpfLongWaitExplorer() {
  const reduce = useReducedMotionAfterHydration();
  const [selected, setSelected] = useState(LAST_I);
  const [announce, setAnnounce] = useState("");
  // 1 = fully drawn. The server renders the drawn chart; it is only hidden, to be
  // drawn in, if it is still below the fold once the page is interactive.
  const [progress, setProgress] = useState(1);
  const reduceRef = useRef(reduce);
  const playRef = useRef<{ stop: () => void } | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  // Draw the lines in once, when the chart first scrolls into view.
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    let armed = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        const still = reduceRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still) {
          io.disconnect();
          return;
        }
        if (!entry.isIntersecting) {
          if (!armed) {
            armed = true;
            setProgress(0);
          }
          return;
        }
        io.disconnect();
        if (!armed) return; // already on screen when the page loaded: leave it drawn
        playRef.current = animate(0, 1, { duration: 1.6, ease: "easeInOut", onUpdate: setProgress });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      playRef.current?.stop();
    };
  }, []);

  function pick(i: number) {
    setSelected(i);
    setAnnounce(describe(i));
  }

  const m = MONTHS[selected];
  const drawn = progress >= 1;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-display text-lg font-semibold text-foreground">Long waits grew faster than the list</h3>
        <p className="mt-1 text-sm text-muted">
          Since {monthName(FIRST.month)} the waiting list grew {Math.round(GROWTH_ALL)}%. The number waiting over 18
          months grew {Math.round(GROWTH_LONG)}%.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        {/* Panel A: both lines indexed to the first month */}
        <p className={PANEL_TITLE}>Index of people waiting, {monthName(FIRST.month)} = 100</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li className="flex items-center gap-2 rounded-md bg-background px-3 py-1.5 font-mono text-xs text-foreground">
            <LineSwatch />
            Everyone waiting <CountingValue value={GROWTH_ALL} progress={progress} />
          </li>
          <li className="flex items-center gap-2 rounded-md bg-background px-3 py-1.5 font-mono text-xs text-accent">
            <LineSwatch long />
            Waiting over 18 months <CountingValue value={GROWTH_LONG} progress={progress} />
          </li>
        </ul>

        <div
          aria-hidden="true"
          className="mt-4 grid grid-cols-[2rem_minmax(0,1fr)_5.5rem] pt-3 sm:grid-cols-[2.25rem_minmax(0,1fr)_9.5rem]"
        >
          {/* y axis */}
          <div className="relative" style={{ height: PLOT_H }}>
            {TICKS.map((t) => (
              <span
                key={t}
                className="absolute right-2 -translate-y-1/2 font-mono text-xs text-muted"
                style={{ top: `${yPct(t)}%` }}
              >
                {t}
              </span>
            ))}
          </div>

          {/* plot */}
          <div ref={plotRef} className="relative" style={{ height: PLOT_H }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              {TICKS.map((t) => (
                <line
                  key={t}
                  x1={0}
                  x2={100}
                  y1={yPct(t)}
                  y2={yPct(t)}
                  stroke={t === 100 ? "var(--muted)" : "var(--border)"}
                  strokeWidth={1}
                  strokeDasharray={t === 100 ? "3 4" : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible motion-reduce:[clip-path:none]!"
              style={{ clipPath: drawn ? "none" : `inset(-10% ${100 - 100 * progress}% -10% -2%)` } as CSSProperties}
            >
              <polyline
                points={POINTS_ALL}
                fill="none"
                stroke="var(--muted)"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <polyline
                points={POINTS_LONG}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={3}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* the month picked on the scrubber */}
            <div className={AFTER_DRAW} style={{ opacity: drawn ? 1 : 0 }}>
              <div
                className="absolute top-0 h-full w-px -translate-x-1/2 bg-foreground/40"
                style={{ left: `${xPct(selected)}%` }}
              />
              <div
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-muted bg-surface"
                style={{ left: `${xPct(selected)}%`, top: `${yPct(idxAll(selected))}%` }}
              />
              <div
                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                style={{ left: `${xPct(selected)}%`, top: `${yPct(idxLong(selected))}%` }}
              />
            </div>
          </div>

          {/* direct labels at the end of each line */}
          <div className={`relative ${AFTER_DRAW}`} style={{ height: PLOT_H, opacity: drawn ? 1 : 0 }}>
            <div className="absolute left-2 right-0 -translate-y-1/2" style={{ top: END_Y.long }}>
              <p className="text-xs font-semibold leading-tight text-foreground">Waiting over 18 months</p>
              <p className="font-mono text-xs text-accent">{Math.round(idxLong(LAST_I))}</p>
            </div>
            <div className="absolute left-2 right-0 -translate-y-1/2" style={{ top: END_Y.all }}>
              <p className="text-xs font-semibold leading-tight text-foreground">Everyone waiting</p>
              <p className="font-mono text-xs text-muted">{Math.round(idxAll(LAST_I))}</p>
            </div>
          </div>

          {/* x axis: a tick and the year at each January */}
          <div />
          <div className="relative h-6">
            {YEAR_STARTS.map(({ i, year }) => (
              <span
                key={year}
                className={`absolute top-1 font-mono text-xs text-muted ${i === 0 ? "" : "-translate-x-1/2"}`}
                style={{ left: `${xPct(i)}%` }}
              >
                {year}
              </span>
            ))}
          </div>
          <div />
        </div>

        {/* scrubber, lined up with the plot so the thumb sits on the picked month */}
        <div className="grid grid-cols-[2rem_minmax(0,1fr)_5.5rem] sm:grid-cols-[2.25rem_minmax(0,1fr)_9.5rem]">
          <div />
          <div className="-mx-2.5">
            <input
              type="range"
              min={0}
              max={LAST_I}
              step={1}
              value={selected}
              onChange={(e) => pick(Number(e.target.value))}
              aria-label="Month"
              aria-valuetext={monthName(m.month)}
              className="block h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-accent [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-muted/50 [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-muted/50 [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-accent"
            />
          </div>
          <div />
        </div>
        <p role="status" className="sr-only">
          {announce}
        </p>

        <div className="mt-2">
          <p className="font-display text-base font-semibold text-foreground">
            {monthName(m.month)}{" "}
            <span className="block font-mono text-xs font-normal text-muted sm:inline">snapshot of {dateName(m.snapshot)}</span>
          </p>
          <dl className="mt-2 grid grid-cols-3 gap-3">
            <div>
              <dt className="text-xs text-muted">Everyone waiting</dt>
              <dd className="font-mono text-sm text-foreground">{num(m.waiting)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Waiting over 18 months</dt>
              <dd className="font-mono text-sm text-accent">{num(m.over18)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Share over 18 months</dt>
              <dd className="font-mono text-sm text-accent">{share(m.over18, m.waiting)}%</dd>
            </div>
          </dl>
        </div>

        {/* Panel B: the specialties with the highest long-wait share */}
        <div className="mt-6 border-t border-border pt-5">
          <p className={PANEL_TITLE}>Highest share waiting over 18 months</p>
          <p className="mt-1 text-xs text-muted">
            Specialties with {num(NTPF_DATA.minListSize)} or more people, {dateName(LAST.snapshot)}. Each bar is the
            specialty&apos;s whole list.
          </p>
          <ol className="mt-4 flex flex-col gap-4">
            {SPECIALTIES.map((s) => (
              <li key={s.name}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-sm text-foreground">{s.name}</span>
                  <span className="font-mono text-xs text-muted">
                    <span className="text-accent">{share(s.over18, s.waiting)}%</span> · {num(s.over18)} of{" "}
                    {num(s.waiting)}
                  </span>
                </div>
                <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full origin-left rounded-full bg-accent"
                    style={{ transform: `scaleX(${s.over18 / s.waiting})` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="sr-only">
        <table>
          <caption>
            People waiting, latest snapshot in each month, {monthName(FIRST.month)} to {monthName(LAST.month)}. Index:{" "}
            {monthName(FIRST.month)} = 100.
          </caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Snapshot date</th>
              <th scope="col">Everyone waiting</th>
              <th scope="col">Waiting over 18 months</th>
              <th scope="col">Share over 18 months</th>
              <th scope="col">Everyone waiting, index</th>
              <th scope="col">Waiting over 18 months, index</th>
            </tr>
          </thead>
          <tbody>
            {MONTHS.map((row, i) => (
              <tr key={row.month}>
                <th scope="row">{monthName(row.month)}</th>
                <td>{dateName(row.snapshot)}</td>
                <td>{num(row.waiting)}</td>
                <td>{num(row.over18)}</td>
                <td>{share(row.over18, row.waiting)}%</td>
                <td>{idxAll(i).toFixed(1)}</td>
                <td>{idxLong(i).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table>
          <caption>
            Highest share waiting over 18 months, specialties with {num(NTPF_DATA.minListSize)} or more people,{" "}
            {dateName(LAST.snapshot)}
          </caption>
          <thead>
            <tr>
              <th scope="col">Specialty</th>
              <th scope="col">Share over 18 months</th>
              <th scope="col">Waiting over 18 months</th>
              <th scope="col">Everyone waiting</th>
            </tr>
          </thead>
          <tbody>
            {SPECIALTIES.map((s) => (
              <tr key={s.name}>
                <th scope="row">{s.name}</th>
                <td>{share(s.over18, s.waiting)}%</td>
                <td>{num(s.over18)}</td>
                <td>{num(s.waiting)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
