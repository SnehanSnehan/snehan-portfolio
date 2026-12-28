"use client";

import { memo, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { animate } from "framer-motion";
import { useReducedMotionAfterHydration } from "../../lib/useReducedMotionAfterHydration";

type ModelFigures = {
  name: string;
  // Confusion matrix on the test set, with "left the bank" as the positive class.
  tn: number;
  fp: number;
  fn: number;
  tp: number;
  // Accuracy in %, as printed by the notebook (worked out for the baseline).
  accuracy: number;
  // F1 for the customers who left, as printed by classification_report; the baseline has none.
  f1: number | null;
};

// Every figure on this graphic comes from this object and nothing else.
// Source: the saved outputs of Churn_Project_Main_one.ipynb in the
// customer-churn-prediction repo:
//  - test set: 2,000 customers, 407 who left and 1,593 who stayed (cell 8, stratified 80/20 split)
//  - logistic regression: accuracy 80.80%, TN 1540, FP 53, FN 331, TP 76, F1 0.28 (cell 10)
//  - Random Forest: accuracy 86.80%, TN 1551, FP 42, FN 222, TP 185, F1 0.58 (cell 11)
//  - XGBoost: accuracy 86.45%, TN 1525, FP 68, FN 203, TP 204, F1 0.60 (cell 12)
// The baseline is not in the notebook. It is computed from the test set: predicting that
// nobody leaves gets the 1,593 who stayed right, 1,593 / 2,000 = 79.65%.
// Precision and recall are worked out below from the counts; they match the
// notebook's performance report (cell 16).
const FIGURES = {
  test: { left: 407, stayed: 1593, total: 2000 },
  models: {
    baseline: { name: "Predict nobody churns", tn: 1593, fp: 0, fn: 407, tp: 0, accuracy: 79.65, f1: null },
    logistic: { name: "Logistic regression", tn: 1540, fp: 53, fn: 331, tp: 76, accuracy: 80.8, f1: 0.28 },
    rf: { name: "Random Forest", tn: 1551, fp: 42, fn: 222, tp: 185, accuracy: 86.8, f1: 0.58 },
    xgb: { name: "XGBoost", tn: 1525, fp: 68, fn: 203, tp: 204, accuracy: 86.45, f1: 0.6 },
  },
} as const satisfies {
  test: { left: number; stayed: number; total: number };
  models: Record<string, ModelFigures>;
};

type ModelId = keyof typeof FIGURES.models;
const ORDER: ModelId[] = ["baseline", "logistic", "rf", "xgb"];
const M: Record<ModelId, ModelFigures> = FIGURES.models;
const T = FIGURES.test;

// What the graphic shows: leavers caught and stayers wrongly flagged. Both are
// whole counts at rest and in between while they animate.
type Shown = { caught: number; alarms: number };
const at = (id: ModelId): Shown => ({ caught: M[id].tp, alarms: M[id].fp });

const pct = (v: number, digits = 1) => `${v.toFixed(digits)}%`;
const count = (v: number) => Math.round(v).toLocaleString("en-IE");
const accuracyOf = (s: Shown) => (100 * (T.stayed - Math.round(s.alarms) + Math.round(s.caught))) / T.total;
const recallOf = (s: Shown) => (100 * Math.round(s.caught)) / T.left;
const precisionOf = (s: Shown) => {
  const flagged = Math.round(s.caught) + Math.round(s.alarms);
  return flagged === 0 ? null : (100 * Math.round(s.caught)) / flagged;
};
const precisionText = (s: Shown) => {
  const p = precisionOf(s);
  return p === null ? "No one flagged" : pct(p);
};

const describe = (id: ModelId) => {
  const s = at(id);
  return (
    `${M[id].name}: catches ${count(s.caught)} of the ${count(T.left)} customers who left and misses ` +
    `${count(T.left - s.caught)}; wrongly flags ${count(s.alarms)} of the ${count(T.stayed)} who stayed. ` +
    `Accuracy ${pct(M[id].accuracy, 2)}, recall ${pct(recallOf(s))}, precision ${precisionText(s)}.`
  );
};

// ---- dot grids (SVG user units) ----
// The 407 leavers as 37 columns of 11 dots, filled column by column from the
// left, so the caught share reads like a bar. Each kind of mark is drawn as one
// path, which keeps the page light even with all four models on screen.
const COLS = 37;
const ROWS = 11;
const PITCH = 8;
const R = 3;
const GRID_W = COLS * PITCH;
const ALARM_ROWS = 2; // room for 74, more than the largest count (68)

const cell = (i: number, rows: number) => ({
  x: PITCH / 2 + Math.floor(i / rows) * PITCH,
  y: PITCH / 2 + (i % rows) * PITCH,
});
const dots = (from: number, to: number, r: number) => {
  let d = "";
  for (let i = from; i < to; i++) {
    const { x, y } = cell(i, ROWS);
    d += `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }
  return d;
};
const squares = (n: number) => {
  const side = 5.4;
  let d = "";
  for (let i = 0; i < n; i++) {
    const { x, y } = cell(i, ALARM_ROWS);
    d += `M${x - side / 2} ${y - side / 2}h${side}v${side}h${-side}z`;
  }
  return d;
};

// Caught leavers are filled dots, missed ones are hollow, so nothing relies on colour.
function LeaverGrid({ caught }: { caught: number }) {
  const n = Math.round(caught);
  return (
    <svg viewBox={`0 0 ${GRID_W} ${ROWS * PITCH}`} aria-hidden="true" focusable="false" className="h-auto w-full">
      <path d={dots(0, n, R)} fill="var(--accent)" />
      <path d={dots(n, T.left, R - 0.6)} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
    </svg>
  );
}

function AlarmGrid({ alarms }: { alarms: number }) {
  return (
    <svg viewBox={`0 0 ${GRID_W} ${ALARM_ROWS * PITCH}`} aria-hidden="true" focusable="false" className="h-auto w-full">
      <path d={squares(Math.round(alarms))} fill="var(--foreground)" />
    </svg>
  );
}

const PANEL_TITLE = "font-mono text-xs uppercase tracking-wide text-muted";

function Panels({ id, s }: { id: ModelId; s: Shown }) {
  const caught = Math.round(s.caught);
  const alarms = Math.round(s.alarms);
  // At rest the accuracy is the notebook's printed figure; while moving it is worked out from the counts.
  const atRest = caught === M[id].tp && alarms === M[id].fp;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className={PANEL_TITLE}>The {count(T.left)} customers who left</p>
        <LeaverGrid caught={s.caught} />
        <div className="flex flex-wrap justify-between gap-x-4 font-mono text-xs">
          <span className="text-accent">
            <span aria-hidden="true">● </span>Caught {count(caught)}
          </span>
          <span className="text-muted">
            <span aria-hidden="true">○ </span>Missed {count(T.left - caught)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className={PANEL_TITLE}>False alarms among the {count(T.stayed)} who stayed</p>
        <AlarmGrid alarms={s.alarms} />
        <p className="font-mono text-xs text-foreground">
          <span aria-hidden="true">■ </span>
          {alarms === 0 ? "None: no one is flagged" : `Flagged but stayed ${count(alarms)}`}
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
        <div>
          <dt className="text-xs text-muted">Accuracy</dt>
          <dd className="font-mono text-sm text-foreground">{pct(atRest ? M[id].accuracy : accuracyOf(s), 2)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Leavers caught (recall)</dt>
          <dd className="font-mono text-sm text-accent">{pct(recallOf(s))}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Flagged who left (precision)</dt>
          <dd className="font-mono text-sm text-foreground">{precisionText(s)}</dd>
        </div>
      </dl>
    </div>
  );
}

// Shown instead of the toggle when the visitor prefers reduced motion: all four
// at once, nothing moves. CSS picks it (not JavaScript), so the right one is on
// screen from the first paint.
const StaticModels = memo(function StaticModels() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {ORDER.map((id) => (
        <div key={id} className="flex flex-col">
          <h4 className="mb-3 font-display text-base font-semibold text-foreground">{M[id].name}</h4>
          <Panels id={id} s={at(id)} />
        </div>
      ))}
    </div>
  );
});

export default function ChurnCatchExplorer() {
  const reduce = useReducedMotionAfterHydration();
  const [model, setModel] = useState<ModelId>("baseline");
  const [shown, setShown] = useState<Shown>(() => at("baseline"));
  const [announce, setAnnounce] = useState("");
  const shownRef = useRef<Shown>(shown);
  const reduceRef = useRef(reduce);
  const playRef = useRef<{ stop: () => void } | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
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
      onUpdate: (p) =>
        put({ caught: from.caught + (target.caught - from.caught) * p, alarms: from.alarms + (target.alarms - from.alarms) * p }),
      onComplete: () => put(target),
    });
  }

  // The baseline, then the Random Forest, then XGBoost, once, when the grid first
  // scrolls into view. Any press of a toggle button cancels it and leaves the
  // visitor in control.
  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const timers = timersRef.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || autoplayed.current) return;
        autoplayed.current = true;
        io.disconnect();
        if (reduceRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timers.push(
          setTimeout(() => {
            setModel("rf");
            moveTo("rf", 1.3);
          }, 1100),
          setTimeout(() => {
            setModel("xgb");
            moveTo("xgb", 0.9);
          }, 4000)
        );
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      playRef.current?.stop();
    };
    // moveTo only reads refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pick(id: ModelId) {
    autoplayed.current = true;
    timersRef.current.forEach(clearTimeout);
    setModel(id);
    setAnnounce(describe(id));
    moveTo(id, reduce ? 0.01 : 0.7);
  }

  // Left and right arrows move between the buttons, as well as Tab.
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
        <h3 className="font-display text-lg font-semibold text-foreground">Accuracy hides the misses</h3>
        <p className="mt-1 text-sm text-muted">
          Predicting that nobody leaves is right for {pct(M.baseline.accuracy, 2)} of the test set and catches no one.
          Pick a model to see how many of the {count(T.left)} customers who left it catches, and how many who stayed it
          flags by mistake.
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

          <div ref={anchorRef} className="mt-5">
            <Panels id={model} s={shown} />
          </div>
        </div>

        <div className="hidden motion-reduce:block">
          <StaticModels />
        </div>
      </div>

      <p className="text-xs text-muted">
        Recall is the share of leavers caught; precision is the share of flagged customers who really left. The
        &ldquo;predict nobody churns&rdquo; baseline is computed from the test set ({count(T.stayed)} of{" "}
        {count(T.total)} stayed); the notebook does not report it.
      </p>

      <div className="sr-only">
        <table>
          <caption>Test-set results by model: customers who left caught and missed, and false alarms</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Leavers caught (of {count(T.left)})</th>
              <th scope="col">Leavers missed</th>
              <th scope="col">False alarms (of {count(T.stayed)} who stayed)</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Precision</th>
              <th scope="col">Recall</th>
              <th scope="col">F1</th>
            </tr>
          </thead>
          <tbody>
            {ORDER.map((id) => (
              <tr key={id}>
                <th scope="row">{M[id].name}</th>
                <td>{count(M[id].tp)}</td>
                <td>{count(M[id].fn)}</td>
                <td>{count(M[id].fp)}</td>
                <td>{pct(M[id].accuracy, 2)}</td>
                <td>{precisionText(at(id))}</td>
                <td>{pct(recallOf(at(id)))}</td>
                <td>{M[id].f1 === null ? "Not applicable" : M[id].f1.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
