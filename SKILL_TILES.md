# Skill tiles: build instructions for the portfolio

**Site:** https://snehan-portfolio-six.vercel.app/
**Repo:** https://github.com/SnehanSnehan/snehan-portfolio
**Written against commit:** `3add15a` on `main` (23 December 2026)

## 1. Read this first

### For Snehan
1. Save this file in the portfolio folder, next to `PORTFOLIO_SPEC.md`, with the name `SKILL_TILES.md`.
2. Upload the same file to the main portfolio chat.
3. `ACHIEVEMENTS_TIMELINE.md` changes a different page, so you can do these two files in either order. Finish one before you start the other.

### For the main portfolio chat
- Your job is to guide Snehan through the two steps in section 4, one step per message.
- For each step, give Snehan a short prompt to paste into Claude Code. **Do not copy the code into that prompt.** Tell Claude Code to read it from the file, for example: *"Read SKILL_TILES.md in this folder. Do Step 1 only, then stop at the checkpoint."*
- Explain each step in plain English. Snehan is a data scientist and newer to React and Next.js.

### For Claude Code
- Follow `CLAUDE.md` as usual: one step, one checkpoint, then wait for Snehan.
- The code in this file is finished and tested. **Copy it exactly. Do not rewrite, shorten or "improve" it.**
- Each "Find" text appears exactly once in its file. If one is missing because the page has changed since commit `3add15a`, keep the newer content, merge this change into it, and show Snehan what you merged.
- Snehan has seen this design and approved it, so do not suggest other layouts. It replaces the "chip style" for skills in the spec, and Step 1 updates the spec.

## 2. What we are building

The Skills section at the bottom of the About page becomes a grid of tiles, each with a small line drawing of what the skill does. The tiles fly in and lock into the grid once, when the section comes into view. Filter buttons show one group at a time. Choosing a tile shows the projects that used the skill, with one sentence on what Snehan did.

## 3. Rules that must stay true

- **The design is locked.** Keep the tiles, icons, order, colours and movement as they are in the code.
- The icons are original drawings. Do not replace them with company logos.
- No skill bars, percentages or ratings.
- **Every sentence in `app/lib/skills.ts` must match what that project's page says.** Never add a project to a skill unless the project really used it.
- Skills without a project on this site stay dimmer and cannot be clicked.
- The tiles fly in once. Nothing loops and nothing follows the mouse.
- With reduced motion turned on, all tiles show at once and nothing moves.
- When a new project is added to the site, also add it to `SHORT_NAMES` and to its skills in `app/lib/skills.ts`.

## 4. Steps

### Step 1: Add the skill tiles

*Subagent: page-builder*

Start from an up-to-date `main`:

```bash
git checkout main
git pull
git checkout -b skill-tiles
```

**File: `app/lib/skills.ts`** (new)

```ts
/**
 * Where each skill was used. Every line repeats something the project page already says,
 * so a skill never claims more than its project shows.
 */
export type Use = { slug: string; how: string };
export type SkillEntry = { name: string; uses: Use[] };

const DISSERTATION = "msc-dissertation-student-satisfaction";
const HOSPITAL = "ntpf-waiting-list-dashboard";
const BUS = "dublin-bus-stops-car-commuting";
const TRACKER = "graduate-job-internship-tracker";
const CHURN = "ecommerce-churn-analysis";
const JOBS = "ai-job-market-intelligence";
const TOURISM = "tourism-spatial-analysis";
const HEALTH = "global-health-indicators-analysis";
const IRONMAN = "ironman-ireland-2022-analysis";

/** Short names, in the order they are listed. */
export const SHORT_NAMES: Record<string, string> = {
  [DISSERTATION]: "MSc dissertation",
  [CHURN]: "Customer churn",
  [HEALTH]: "Global health",
  [IRONMAN]: "Ironman 2022",
  [HOSPITAL]: "Hospital dashboard",
  [JOBS]: "Job market",
  [BUS]: "Dublin bus stops",
  [TOURISM]: "Tourism maps",
  [TRACKER]: "Job tracker",
};

export const SKILL_GROUPS: { category: string; skills: SkillEntry[] }[] = [
  {
    category: "Data & Analysis",
    skills: [
      {
        name: "R",
        uses: [
          { slug: DISSERTATION, how: "Cleaned and matched two survey years, then modelled satisfaction" },
          { slug: CHURN, how: "Split 93,358 customers into 5 groups by buying behaviour" },
          { slug: HEALTH, how: "Compared health spending with life expectancy across countries" },
          { slug: IRONMAN, how: "Compared 1,045 athletes by age group, gender and race stage" },
        ],
      },
      {
        name: "Python",
        uses: [
          { slug: JOBS, how: "Built the pipeline that cleans 12,217 job postings" },
          { slug: BUS, how: "Fitted the regressions with geopandas, spreg and statsmodels" },
        ],
      },
      { name: "SQL", uses: [{ slug: TOURISM, how: "Wrote spatial queries, views and indexes over 8,044 places" }] },
      { name: "Power BI", uses: [{ slug: HOSPITAL, how: "Built the dashboard, star schema and DAX measures" }] },
      {
        name: "Data Cleaning",
        uses: [
          { slug: DISSERTATION, how: "Made the 2019 and 2023 surveys comparable" },
          { slug: HEALTH, how: "Handled missing values in two decades of country data" },
          { slug: IRONMAN, how: "Turned race times into numbers that can be compared" },
          { slug: HOSPITAL, how: "Combined yearly files and fixed numbers stored as text" },
          { slug: JOBS, how: "Cleaned real job postings and pulled out the skills" },
        ],
      },
      {
        name: "Data Visualisation",
        uses: [
          { slug: HEALTH, how: "Charts of spending, life expectancy and mortality in ggplot2" },
          { slug: IRONMAN, how: "Charts of each race stage in ggplot2" },
          { slug: HOSPITAL, how: "Dashboard pages designed from a mockup first" },
          { slug: JOBS, how: "Interactive dashboard of in-demand skills" },
          { slug: TOURISM, how: "Maps of facilities by district in QGIS" },
        ],
      },
    ],
  },
  {
    category: "Statistics & ML",
    skills: [
      {
        name: "Regression & Statistical Modelling",
        uses: [
          { slug: DISSERTATION, how: "Logistic and ordinal regression with a three-way interaction" },
          { slug: CHURN, how: "Logistic regression on order history" },
          { slug: BUS, how: "Spatial regression with controls chosen from a causal diagram" },
        ],
      },
      {
        name: "Model Validation",
        uses: [
          { slug: DISSERTATION, how: "Hosmer-Lemeshow test, ROC/AUC and a second model type" },
          { slug: CHURN, how: "Compared with a baseline and reported there was no useful signal" },
          { slug: BUS, how: "Checked collinearity and used robust standard errors" },
        ],
      },
      { name: "Scikit-learn", uses: [] },
      { name: "Random Forest & XGBoost", uses: [] },
      { name: "SHAP Explainability", uses: [] },
    ],
  },
  {
    category: "Spatial & Databases",
    skills: [
      {
        name: "Spatial Analysis",
        uses: [
          { slug: BUS, how: "Tested for spatial patterns the first model missed" },
          { slug: TOURISM, how: "Nearest-neighbour distances and 2 km buffers" },
        ],
      },
      { name: "PostgreSQL", uses: [{ slug: TOURISM, how: "Stored attractions, hotels and restaurants for 30 districts" }] },
      { name: "PostGIS", uses: [{ slug: TOURISM, how: "ST_Intersects, ST_DWithin and ST_Distance queries" }] },
      { name: "QGIS", uses: [{ slug: TOURISM, how: "Maps showing where facilities cluster" }] },
    ],
  },
  {
    category: "Engineering",
    skills: [
      { name: "Streamlit", uses: [{ slug: JOBS, how: "Dashboard that compares your skills with a chosen role" }] },
      { name: "Node & MongoDB", uses: [{ slug: TRACKER, how: "Built the Express server, login and API routes" }] },
      { name: "Docker & GitLab CI/CD", uses: [{ slug: TRACKER, how: "Ran the GitLab branches; the app is deployed with Docker" }] },
      { name: "Next.js & React", uses: [] },
      { name: "Git", uses: [] },
      { name: "Java", uses: [] },
    ],
  },
];
```

**File: `app/components/SkillIcon.tsx`** (new)

```tsx
import type { ReactNode } from "react";

/**
 * A small line drawing of what each skill does, all in one style. These are original
 * drawings, not company logos. `pathLength={1}` lets the CSS draw every line at the same speed.
 */
const line = (d: string) => <path key={d} d={d} pathLength={1} />;
const dot = (x: number, y: number, r = 1.6) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="skill-dot" />;

const ICONS: Record<string, ReactNode> = {
  R: [line("M3 26H29"), line("M4 25C11 25 11 7 16 7S21 25 28 25"), line("M16 11V26")],
  Python: [line("M4 6H28V26H4Z"), line("M9 12L13 16L9 20"), line("M16 21H22")],
  SQL: [line("M4 6H28V26H4Z"), line("M4 12.500H28"), line("M4 19.250H28"), line("M13 6V26"), dot(20.5, 16)],
  "Power BI": [line("M4 5H28V21H4Z"), line("M10 17V13"), line("M16 17V9"), line("M22 17V11.500"), line("M11 27H21"), line("M16 21V27")],
  "Data Cleaning": [line("M4 6H28L19 17V26L13 23V17Z"), dot(11, 9.5, 1.2), dot(16, 11, 1.2), dot(21, 9.5, 1.2)],
  "Data Visualisation": [line("M5 5V27H28"), line("M9 21L14 15L19 18L27 8"), dot(27, 8), dot(14, 15)],
  "Regression & Statistical Modelling": [line("M5 5V27H28"), line("M7 24L27 8"), dot(10, 18.5), dot(14, 21.5), dot(18, 12), dot(23, 14.5)],
  "Model Validation": [line("M5 5H27V27H5Z"), line("M16 5V27"), line("M5 16H27"), line("M8 10.500L10 12.500L13.500 8.500"), line("M19 21.500L21 23.500L24.500 19.500")],
  "Scikit-learn": [line("M5 26C12 24 10 12 27 7"), dot(8, 11), dot(13, 8), dot(9, 17), dot(19, 22), dot(24, 17), dot(25, 24)],
  "Random Forest & XGBoost": [line("M16 9V13L9 17"), line("M16 13L23 17"), line("M9 19L6 24"), line("M9 19L13 24"), line("M23 19L20 24"), line("M23 19L27 24"), dot(16, 7, 2.2), dot(9, 18, 1.8), dot(23, 18, 1.8), dot(6, 25), dot(13, 25), dot(20, 25), dot(27, 25)],
  "SHAP Explainability": [line("M16 4V28"), line("M16 8H27"), line("M16 14H23"), line("M16 20H8"), line("M16 25H12")],
  "Spatial Analysis": [line("M16 5A11 11 0 1 1 15.990 5"), line("M16 10.500A5.500 5.500 0 1 1 15.990 10.500"), dot(16, 16, 1.8), dot(24, 9), dot(9.5, 23)],
  PostgreSQL: [line("M6 8C6 3.500 26 3.500 26 8S6 12.500 6 8"), line("M6 8V24C6 28.500 26 28.500 26 24V8"), line("M6 16C6 20.500 26 20.500 26 16")],
  PostGIS: [line("M16 21C10 14.500 9 12.500 9 10A7 7 0 0 1 23 10C23 12.500 22 14.500 16 21Z"), dot(16, 10, 2), line("M10 21L4 27H28L22 21")],
  QGIS: [line("M16 4L28 10L16 16L4 10Z"), line("M4 16L16 22L28 16"), line("M4 22L16 28L28 22")],
  Streamlit: [line("M4 6H28V26H4Z"), line("M4 11H28"), line("M9 17H23"), line("M9 22H18"), dot(18, 17, 2), dot(12, 22, 2)],
  "Node & MongoDB": [line("M5 5H27V13H5Z"), line("M5 19H27V27H5Z"), line("M16 13V19"), dot(10, 9), dot(10, 23)],
  "Docker & GitLab CI/CD": [line("M4 18H12V26H4Z"), line("M12 18H20V26H12Z"), line("M8 10H16V18H8Z"), line("M22 8H28"), line("M25 5L28 8L25 11")],
  "Next.js & React": [line("M4 6H28V26H4Z"), line("M4 11H28"), line("M13 15L9.500 18.500L13 22"), line("M19 15L22.500 18.500L19 22")],
  Git: [line("M10 9V23"), line("M10 19C10 14 22 18 22 11"), dot(10, 7, 2.4), dot(10, 25, 2.4), dot(22, 9, 2.4)],
  Java: [line("M12 5C6 5 11 16 5 16C11 16 6 27 12 27"), line("M20 5C26 5 21 16 27 16C21 16 26 27 20 27"), dot(16, 16)],
};

export default function SkillIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="skill-icon size-9"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}
```

**File: `app/components/SkillTiles.tsx`** (new)

```tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { SHORT_NAMES, SKILL_GROUPS } from "../lib/skills";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";
import SkillIcon from "./SkillIcon";

const ALL = "All";
const SKILLS = SKILL_GROUPS.flatMap((g) => g.skills.map((s) => ({ ...s, category: g.category })));
const TILE_LABELS: Record<string, string> = {
  "Regression & Statistical Modelling": "Regression",
  "Data Visualisation": "Data Viz",
  "Random Forest & XGBoost": "Forests & XGBoost",
  "SHAP Explainability": "SHAP",
  "Docker & GitLab CI/CD": "Docker & CI/CD",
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
  const shouldReduceMotion = useReducedMotionAfterHydration();
  const shown = SKILLS.filter((s) => group === ALL || s.category === group);
  const skill = SKILLS.find((s) => s.name === chosen)!;

  function filter(next: string) {
    // Hold the height, so the page does not jump when a filter leaves fewer tiles.
    const section = sectionRef.current;
    if (section) section.style.minHeight = next === ALL ? "" : `${section.offsetHeight}px`;
    setGroup(next);
    // Keep the box below in step with what is visible.
    const visible = SKILLS.filter((s) => next === ALL || s.category === next);
    if (!visible.some((s) => s.name === chosen)) setChosen(visible.find((s) => s.uses.length > 0)!.name);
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
      <div role="group" aria-label="Filter skills" className="flex flex-wrap gap-2">
        {[ALL, ...SKILL_GROUPS.map((g) => g.category)].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={group === name}
            onClick={() => filter(name)}
            className={`tap-target rounded-full border px-3.5 py-1 text-sm transition-colors ${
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
        className="-mx-6 mt-6 grid grid-cols-3 gap-3 min-[430px]:grid-cols-4 overflow-x-clip px-6 sm:grid-cols-6"
        initial={shouldReduceMotion ? "visible" : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.035 } } }}
      >
        <AnimatePresence mode="popLayout">
          {shown.map(({ name, uses }) => (
            <motion.li
              key={name}
              layout={!shouldReduceMotion}
              custom={SKILLS.findIndex((s) => s.name === name)}
              variants={{
                hidden: (i: number) => ({ opacity: 0, scale: 0.5, ...scatter(i) }),
                visible: { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, transition: { type: "spring", stiffness: 130, damping: 17 } },
              }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.6, transition: { duration: 0.18 } }}
            >
              <Tile name={name} count={uses.length} chosen={chosen === name} onChoose={() => choose(name)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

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

function Tile({ name, count, chosen, onChoose }: { name: string; count: number; chosen: boolean; onChoose: () => void }) {
  const look = "flex h-full w-full flex-col items-center gap-2.5 rounded-xl border px-1.5 py-4 text-center text-xs";
  const content = (
    <>
      <SkillIcon name={name} />
      <span>{TILE_LABELS[name] ?? name}</span>
    </>
  );
  // A skill without a project on this site is shown, but there is nothing to open.
  if (count === 0) return <div className={`${look} border-border bg-surface/40 text-muted`}>{content}</div>;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={`${look} skill-tile transition-[color,border-color,box-shadow,background-color] duration-300 ${
        chosen
          ? "border-accent bg-surface text-accent shadow-[0_0_24px_-6px_rgba(232,163,61,0.55)]"
          : "border-border bg-surface text-foreground hover:border-accent hover:text-accent"
      }`}
    >
      {content}
    </button>
  );
}
```

**Add to the end of `app/globals.css`:**

```css
/* Skills on the About page: the answer box appears row by row. */
@media (prefers-reduced-motion: no-preference) {
  .proof-row {
    animation: proof-in 0.35s ease-out backwards;
  }

  .proof-bar {
    transform-origin: 50% 0;
    animation: proof-bar-in 0.4s ease-out backwards;
  }
}

@keyframes proof-in {
  from {
    opacity: 0;
    transform: translateX(-8px);
  }
}

@keyframes proof-bar-in {
  from {
    transform: scaleY(0);
  }
}

/* The skill icons draw themselves when their tile is pointed at or chosen. */
.skill-dot {
  fill: currentColor;
  stroke: none;
}

@media (prefers-reduced-motion: no-preference) {
  .skill-tile:hover .skill-icon path,
  .skill-tile[aria-pressed="true"] .skill-icon path {
    stroke-dasharray: 1 1.1;
    animation: skill-draw 0.7s ease-out;
  }
}

@keyframes skill-draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
```

**Edit: `app/about/page.tsx`**

Find:

```tsx
import Reveal from "../components/Reveal";
```

Replace with:

```tsx
import Reveal from "../components/Reveal";
import SkillTiles from "../components/SkillTiles";
```

Find this list and **delete it**, because the skills now live in `app/lib/skills.ts`:

```tsx
const SKILLS = [
  {
    category: "Data & Analysis",
    items: ["Python", "R", "SQL", "Data Cleaning", "Data Visualisation", "Power BI"],
  },
  {
    category: "Statistics & ML",
    items: [
      "Regression & Statistical Modelling",
      "Scikit-learn",
      "Random Forest & XGBoost",
      "SHAP Explainability",
      "Model Validation",
    ],
  },
  {
    category: "Spatial & Databases",
    items: ["PostgreSQL", "PostGIS", "QGIS", "Spatial Analysis"],
  },
  {
    category: "Engineering",
    items: ["Streamlit", "Next.js & React", "Node & MongoDB", "Docker & GitLab CI/CD", "Git", "Java"],
  },
];
```

Find:

```tsx
      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        {SKILLS.map((group, i) => (
          <Reveal key={group.category} delay={(i % 2) * 0.1}>
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted">
              {group.category}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
```

Replace with:

```tsx
      <SkillTiles />
```

In `PORTFOLIO_SPEC.md`:

1. Under **Skills (4 groups, chip style, no bars)**, change the heading to `### Skills (4 groups, icon tiles, no bars)` and add this line below it: `The live list is in app/lib/skills.ts, with the project behind each skill. Design locked`
2. Under **Motion**, add: `- About skills: tiles fly into the grid once, and choosing one shows the projects that used it (SkillTiles.tsx)`

**Checkpoint:** `npm run lint` and `npm run build` pass. Then run `npm run dev` and check the About page:

1. Scrolling down to Skills makes the tiles fly in and lock into a grid.
2. Each filter button shows only its own group, and "All" brings everything back.
3. Clicking a tile changes the box below to that skill's projects, and each project name opens its page.
4. On a phone width, tapping a tile near the top scrolls the answer into view.

**Commit:** `feat(about): show skills as tiles with the projects behind them`

---

### Step 2: Test, preview, then go live

*Subagents: qa-debugger, then deploy-engineer*

- [ ] No sideways scrolling at 320px, 390px, 768px and 1440px wide, also before the tiles have flown in
- [ ] Reduced motion on (Chrome DevTools, Rendering tab): all tiles show at once
- [ ] Every tile can be reached and opened with the Tab and Enter keys, except the dimmer ones
- [ ] No errors in the console
- [ ] `npm run lint` and `npm run build` pass

Then push the branch:

```bash
git push -u origin skill-tiles
```

If the repo is connected to Vercel, this creates a separate preview link. **Snehan opens that link on his own laptop and phone.**

Merge into `main` only after Snehan says it looks right, because that updates the live site.

To undo it before merging, run `git checkout main`. The live site was never changed.