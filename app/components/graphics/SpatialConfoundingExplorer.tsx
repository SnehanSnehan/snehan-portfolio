"use client";

import { memo, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { animate } from "framer-motion";
import { useReducedMotionAfterHydration } from "../../lib/useReducedMotionAfterHydration";

// Every figure on this graphic comes from this object and nothing else.
// Source: the saved outputs of notebooks/02_spatial_regression.ipynb in the
// ncg613-dublin-car-commuting repo (the team's notebook):
//  - OLS, log_bus_density: coefficient -0.01417 with HC3 robust SE 0.00303,
//    t = -4.679, p printed as 0.0000 ("ROBUST STANDARD ERRORS HC3", cell 4)
//  - Spatial error model (GM_Error), log_bus_density: coefficient -0.00153,
//    SE 0.00169, z = -0.90434, p = 0.36581; lambda 0.77413 (cell 8)
//  - Moran's I of the residuals: OLS 0.658758, p = 0.0010 (cell 7); spatial
//    error model, filtered residuals 0.093549, p = 0.0010 (cell 9). Both p-values
//    come from 999 permutations, so 0.001 is the smallest possible.
// The 95% intervals are worked out below as coefficient +/- 1.96 x SE.
const FIGURES = {
  models: {
    ols: {
      name: "Ordinary regression (OLS)",
      seKind: "HC3 robust standard error",
      beta: -0.01417,
      se: 0.00303,
      p: 0, // printed as 0.0000, so shown as p < 0.001
      moran: 0.658758,
      moranP: 0.001,
    },
    sem: {
      name: "Spatial error model",
      seKind: "GMM standard error",
      beta: -0.00153,
      se: 0.00169,
      p: 0.36581,
      moran: 0.093549,
      moranP: 0.001,
    },
  },
  z95: 1.96,
  alpha: 0.05,
  // Coefficient axis: a tick every 0.005, labels at the ones listed.
  axis: {
    min: -0.025,
    max: 0.005,
    ticks: [-0.025, -0.02, -0.015, -0.01, -0.005, 0, 0.005],
    labelled: [-0.02, -0.01, 0],
  },
  moranAxisMax: 1,
} as const;

type ModelId = keyof typeof FIGURES.models;
const ORDER: ModelId[] = ["ols", "sem"];
type Shown = { beta: number; lo: number; hi: number; moran: number };

const M = FIGURES.models;
const at = (id: ModelId): Shown => ({
  beta: M[id].beta,
  lo: M[id].beta - FIGURES.z95 * M[id].se,
  hi: M[id].beta + FIGURES.z95 * M[id].se,
  moran: M[id].moran,
});
const mix = (a: Shown, b: Shown, p: number): Shown => ({
  beta: a.beta + (b.beta - a.beta) * p,
  lo: a.lo + (b.lo - a.lo) * p,
  hi: a.hi + (b.hi - a.hi) * p,
  moran: a.moran + (b.moran - a.moran) * p,
});

// Typographic minus, so a screen reader says "minus".
const coef = (v: number) => {
  const r = Number(v.toFixed(4));
  return r === 0 ? "0.0000" : `${r < 0 ? "−" : "+"}${Math.abs(r).toFixed(4)}`;
};
const axisLabel = (v: number) => (v === 0 ? "0" : `${v < 0 ? "−" : "+"}${Math.abs(v)}`);
const pText = (p: number) => (p < 0.001 ? "p < 0.001" : `p = ${p.toFixed(3)}`);
const moranText = (v: number) => v.toFixed(3);
const significant = (id: ModelId) => M[id].p < FIGURES.alpha;
const ciText = (s: Shown) => `${coef(s.lo)} to ${coef(s.hi)}`;
const MORAN_DROP = Math.round(100 * (1 - M.sem.moran / M.ols.moran));

const moranNote = (id: ModelId) =>
  id === "ols"
    ? `${pText(M.ols.moranP)}: neighbouring areas' residuals are strongly alike`
    : `${pText(M.sem.moranP)}: ${MORAN_DROP}% lower than OLS, but still significant`;

const describe = (id: ModelId) => {
  const s = at(id);
  return (
    `Showing the ${M[id].name.toLowerCase()}. Bus-stop density coefficient ${coef(s.beta)}, 95% interval ` +
    `${ciText(s)}, ${pText(M[id].p)}; the interval ${s.hi < 0 ? "does not cross" : "crosses"} zero. ` +
    `Moran's I of the residuals ${moranText(s.moran)}, ${pText(M[id].moranP)}.`
  );
};

// ---- coefficient plot geometry (SVG user units) ----
// Narrow on purpose: on a phone this draws at about 0.85 scale, so 12-13.5
// unit text stays near 11-12px.
const W = 340;
const H = 146;
const X0 = 16;
const X1 = 324;
const ROW = 70;
const AXIS_Y = 102;
const px = (v: number) => X0 + ((v - FIGURES.axis.min) / (FIGURES.axis.max - FIGURES.axis.min)) * (X1 - X0);
// The coefficient label ends just right of the dot, but never past the zero
// line, so the line does not run through it.
const LABEL_RIGHT = 28;
const labelEnd = (x: number) => Math.max(60, Math.min(x + LABEL_RIGHT, px(0) - 8));

// The coefficient as a dot with its 95% interval as a bar, against a solid,
// labelled zero line. Whether the bar crosses zero is also written out, so
// nothing relies on colour.
function CoefPlot({ s }: { s: Shown }) {
  const zero = px(0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="mx-auto h-auto w-full">
      {FIGURES.axis.ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} y1={AXIS_Y} x2={px(t)} y2={AXIS_Y + 6} stroke="var(--muted)" strokeWidth={1.5} />
          {(FIGURES.axis.labelled as readonly number[]).includes(t) && (
            <text x={px(t)} y={AXIS_Y + 22} textAnchor="middle" fontSize={12} fill="var(--muted)">
              {axisLabel(t)}
            </text>
          )}
        </g>
      ))}
      <line x1={X0} y1={AXIS_Y} x2={X1} y2={AXIS_Y} stroke="var(--muted)" strokeWidth={1.5} />
      <text x={W / 2} y={AXIS_Y + 42} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
        Bus-stop density coefficient · bar = 95% interval
      </text>

      <line x1={zero} y1={24} x2={zero} y2={AXIS_Y} stroke="var(--foreground)" strokeWidth={2} />
      <text x={zero} y={16} textAnchor="middle" fontSize={12} fill="var(--foreground)">
        0 = no effect
      </text>

      <path
        d={`M${px(s.lo)} ${ROW - 7}V${ROW + 7}M${px(s.lo)} ${ROW}H${px(s.hi)}M${px(s.hi)} ${ROW - 7}V${ROW + 7}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={3}
      />
      <circle cx={px(s.beta)} cy={ROW} r={8} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
      <text
        x={labelEnd(px(s.beta))}
        y={ROW - 16}
        textAnchor="end"
        fontSize={13.5}
        fontWeight={600}
        fill="var(--foreground)"
        className="font-display"
      >
        {coef(s.beta)}
      </text>
    </svg>
  );
}

// Moran's I of the residuals as one labelled bar on a 0 to 1 scale. Only a
// transform changes as it animates, so nothing is re-laid-out.
function MoranBar({ value }: { value: number }) {
  const share = value / FIGURES.moranAxisMax;
  return (
    <div aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-background">
          <div className="absolute inset-0 origin-left rounded-full bg-accent" style={{ transform: `scaleX(${share})` }} />
        </div>
        <span className="w-12 shrink-0 font-mono text-sm text-foreground">{moranText(value)}</span>
      </div>
      <div className="mr-15 mt-1 flex justify-between font-mono text-xs text-muted">
        <span>0 = no clustering</span>
        <span>{FIGURES.moranAxisMax}</span>
      </div>
    </div>
  );
}

// Shows a number that changes as the plot animates. Both texts are rendered and
// CSS picks which one is seen, so the server and client markup match and
// reduced motion shows the final text from the first paint. Screen readers only
// get the final text.
function MovingText({ moving, final }: { moving: string; final: string }) {
  return (
    <>
      <span aria-hidden="true" className="motion-reduce:hidden">
        {moving}
      </span>
      <span className="sr-only select-none motion-reduce:not-sr-only motion-reduce:select-auto">{final}</span>
    </>
  );
}

const PANEL_TITLE = "font-mono text-xs uppercase tracking-wide text-muted";

function Readout({ id, s }: { id: ModelId; s: Shown }) {
  const f = at(id);
  return (
    <dl className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <dt className="text-xs text-muted">95% interval</dt>
        <dd className="font-mono text-sm text-foreground">
          <MovingText moving={ciText(s)} final={ciText(f)} />
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted">p-value</dt>
        <dd className="font-mono text-sm text-accent">{pText(M[id].p)}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted">Significant at 5%?</dt>
        <dd className="font-mono text-sm text-foreground">
          {significant(id) ? "Yes: interval misses zero" : "No: interval crosses zero"}
        </dd>
      </div>
    </dl>
  );
}

function ModelPanels({ id, s }: { id: ModelId; s: Shown }) {
  return (
    <>
      <div className="flex flex-col gap-3">
        <p className={PANEL_TITLE}>Effect of bus-stop density on car share</p>
        <CoefPlot s={s} />
        <Readout id={id} s={s} />
      </div>
      <div className="mt-6 flex flex-col gap-2">
        <p className={PANEL_TITLE}>Clustering left in the residuals (Moran&apos;s I)</p>
        <MoranBar value={s.moran} />
        <p className="text-xs text-muted">{moranNote(id)}</p>
      </div>
    </>
  );
}

// Shown instead of the toggle when the visitor prefers reduced motion: both
// models at once, nothing moves. CSS picks it (not JavaScript), so the right one
// is on screen from the first paint.
const StaticModels = memo(function StaticModels() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {ORDER.map((id) => (
        <div key={id} className="flex flex-col">
          <h4 className="mb-3 font-display text-base font-semibold text-foreground">{M[id].name}</h4>
          <ModelPanels id={id} s={at(id)} />
        </div>
      ))}
    </div>
  );
});

export default function SpatialConfoundingExplorer() {
  const reduce = useReducedMotionAfterHydration();
  const [model, setModel] = useState<ModelId>("ols");
  const [shown, setShown] = useState<Shown>(() => at("ols"));
  const [announce, setAnnounce] = useState("");
  const shownRef = useRef<Shown>(shown);
  const reduceRef = useRef(reduce);
  const playRef = useRef<{ stop: () => void } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const autoplayed = useRef(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  function put(v: Shown) {
    shownRef.current = v;
    setShown(v);
  }

  function moveTo(to: ModelId, seconds: number) {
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

  // OLS, then the spatial error model, once, when the plot first scrolls into
  // view. Any press of a toggle button cancels it and leaves the visitor in
  // control.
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
          setModel("sem");
          moveTo("sem", 1.4);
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

  function pick(id: ModelId) {
    autoplayed.current = true;
    clearTimeout(timerRef.current);
    setModel(id);
    setAnnounce(describe(id));
    moveTo(id, reduce ? 0.01 : 0.7);
  }

  // Left and right arrows move between the two buttons, as well as Tab.
  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : ORDER.length - 1)) % ORDER.length;
    buttonRefs.current[next]?.focus();
    pick(ORDER[next]);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-display text-lg font-semibold text-foreground">The effect that disappeared</h3>
        <p className="mt-1 text-sm text-muted">
          In an ordinary regression, more bus stops looked like less car commuting. Once we allowed for spatial
          clustering, the effect was no longer significant.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="mx-auto w-full max-w-md motion-reduce:hidden">
          <div role="group" aria-label="Model" className="flex flex-wrap gap-2">
            {ORDER.map((id, i) => (
              <button
                key={id}
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                type="button"
                aria-pressed={model === id}
                onClick={() => pick(id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-11 rounded-full border px-4 py-1 font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  model === id ? "border-accent text-accent" : "border-border text-muted hover:border-accent/60"
                }`}
              >
                {M[id].name}
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            {announce}
          </p>

          <div ref={anchorRef} className="mt-4">
            <ModelPanels id={model} s={shown} />
          </div>
        </div>

        <div className="hidden motion-reduce:block">
          <StaticModels />
        </div>
      </div>

      <p className="text-xs text-muted">
        The bus-stop measure is the log of stops per km². The OLS interval uses the {M.ols.seKind}; the spatial error
        model interval uses its {M.sem.seKind}. Both intervals are the coefficient ± {FIGURES.z95} standard errors.
      </p>

      <div className="sr-only">
        <table>
          <caption>Bus-stop density coefficient and residual clustering, by model</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Coefficient</th>
              <th scope="col">Standard error</th>
              <th scope="col">95% interval</th>
              <th scope="col">p-value</th>
              <th scope="col">Moran&apos;s I of residuals</th>
              <th scope="col">Moran&apos;s I p-value</th>
            </tr>
          </thead>
          <tbody>
            {ORDER.map((id) => (
              <tr key={id}>
                <th scope="row">{M[id].name}</th>
                <td>{coef(M[id].beta)}</td>
                <td>
                  {M[id].se.toFixed(5)} ({M[id].seKind})
                </td>
                <td>{ciText(at(id))}</td>
                <td>{pText(M[id].p)}</td>
                <td>{moranText(M[id].moran)}</td>
                <td>{pText(M[id].moranP)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
