"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { SHORT_NAMES, SKILL_GROUPS } from "../lib/skills";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";
import SkillIcon from "./SkillIcon";

const ALL = "All";
const SKILLS = SKILL_GROUPS.flatMap((g) => g.skills.map((s) => ({ ...s, category: g.category })));
/** Only skills with a project on this site get a tile; the rest are listed as text under the grid. */
const TILES = SKILLS.filter((s) => s.uses.length > 0);
const TILE_LABELS: Record<string, string> = {
  "Regression & Statistical Modelling": "Regression",
  "Data Visualisation": "Data Viz",
  "Random Forest & XGBoost": "Forests & XGBoost",
  "SHAP Explainability": "SHAP",
};

/** Where a tile starts before it flies into the grid. Fixed per tile, so it is the same every time. */
const scatter = (i: number) => ({
  x: Math.sin(i * 12.9) * 130,
  y: 90 + ((i * 37) % 80),
  rotate: Math.sin(i * 7.3) * 40,
});

/** Skills as tiles that fly into a grid. Choosing one shows the projects it was used in. */
export default function SkillTiles() {
  const [group, setGroup] = useState(ALL);
  const [chosen, setChosen] = useState("R");
  const sectionRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotionAfterHydration();
  const shown = TILES.filter((s) => group === ALL || s.category === group);
  const familiar = SKILLS.filter((s) => s.uses.length === 0 && (group === ALL || s.category === group));
  const skill = SKILLS.find((s) => s.name === chosen)!;

  function filter(next: string) {
    // Hold the height, so the page does not jump when a filter leaves fewer tiles.
    const section = sectionRef.current;
    if (section) section.style.minHeight = next === ALL ? "" : `${section.offsetHeight}px`;
    setGroup(next);
    // Keep the box below in step with what is visible.
    const visible = TILES.filter((s) => next === ALL || s.category === next);
    if (!visible.some((s) => s.name === chosen)) setChosen(visible[0].name);
  }

  function choose(name: string) {
    setChosen(name);
    // On a phone the answer can be below the screen, so bring it into view.
    requestAnimationFrame(() =>
      answerRef.current?.scrollIntoView({ block: "nearest", behavior: shouldReduceMotion ? "auto" : "smooth" })
    );
  }

  return (
    <div ref={sectionRef} className="mt-6">
      <div role="group" aria-label="Filter skills" className="flex flex-wrap gap-x-2 gap-y-3.5">
        {[ALL, ...SKILL_GROUPS.map((g) => g.category)].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={group === name}
            onClick={() => filter(name)}
            className={`tap-target rounded-full border px-3.5 py-1 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              group === name ? "border-accent text-accent" : "border-border text-muted hover:border-accent hover:text-accent"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <motion.ul
        key={shouldReduceMotion ? "still" : "moving"}
        // The clip stops waiting tiles from making the page scroll sideways.
        className="-mx-6 mt-6 grid auto-rows-fr grid-cols-3 gap-3 min-[430px]:grid-cols-4 overflow-x-clip px-6 sm:grid-cols-6"
        ref={gridRef}
        initial={shouldReduceMotion ? "visible" : "hidden"}
        // Driven by state, so tiles that come back after a filter change also settle into place.
        animate={shouldReduceMotion || inView ? "visible" : "hidden"}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.035 } } }}
      >
        <AnimatePresence mode="popLayout">
          {shown.map(({ name }) => (
            <motion.li
              key={name}
              layout={!shouldReduceMotion}
              custom={TILES.findIndex((s) => s.name === name)}
              variants={{
                hidden: (i: number) => ({ opacity: 0, scale: 0.5, ...scatter(i) }),
                visible: { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, transition: { type: "spring", stiffness: 130, damping: 17 } },
              }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.6, transition: { duration: 0.18 } }}
            >
              <Tile name={name} chosen={chosen === name} onChoose={() => choose(name)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {familiar.length > 0 && (
        <p className="mt-4 text-xs text-muted">
          Also familiar with: {familiar.map((s) => s.name).join(", ")}. No project on this site yet.
        </p>
      )}

      <div ref={answerRef} role="status" className="mt-6 scroll-mb-6 rounded-lg border border-border bg-surface p-5 sm:p-6">
        <p className="font-display text-lg font-semibold">
          {skill.name}{" "}
          <span className="font-normal text-muted">
            in {skill.uses.length} {skill.uses.length === 1 ? "project" : "projects"}
          </span>
        </p>
        <ul key={chosen} className="mt-4 flex flex-col gap-4">
          {skill.uses.map(({ slug, how }, i) => (
            <li
              key={slug}
              className="proof-row relative pl-4 sm:grid sm:grid-cols-[10.5rem_1fr] sm:gap-4"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span
                aria-hidden="true"
                className="proof-bar absolute inset-y-0.5 left-0 w-0.5 rounded bg-accent"
                style={{ animationDelay: `${i * 80}ms` }}
              />
              <Link
                href={`/projects/${slug}`}
                className="text-sm font-medium underline decoration-border underline-offset-4 transition-colors hover:text-accent"
              >
                {SHORT_NAMES[slug]}
              </Link>
              <span className="mt-1 block text-sm text-muted sm:mt-0">{how}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Tile({ name, chosen, onChoose }: { name: string; chosen: boolean; onChoose: () => void }) {
  // One minimum height that fits a two-line label, so tiles match under every filter.
  const look = "flex h-full min-h-28 w-full flex-col items-center gap-2.5 rounded-xl border px-1.5 py-4 text-center text-xs";
  const content = (
    <>
      <SkillIcon name={name} />
      <span>{TILE_LABELS[name] ?? name}</span>
    </>
  );
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={`${look} skill-tile transition-[color,border-color,box-shadow,background-color] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
        chosen
          ? "border-accent bg-surface text-accent shadow-[0_0_24px_-6px_rgba(232,163,61,0.55)]"
          : "border-border bg-surface text-foreground hover:border-accent hover:text-accent"
      }`}
    >
      {content}
    </button>
  );
}
