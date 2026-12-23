# Data story hero: build instructions for the portfolio

**Site:** https://snehan-portfolio-six.vercel.app/
**Repo:** https://github.com/SnehanSnehan/snehan-portfolio
**Written against commit:** `318d2f6` (22 December 2026)

## 1. Read this first

### For Snehan
1. Save this file in the portfolio folder, next to `PORTFOLIO_SPEC.md`, with the name `DATA_STORY_HERO.md`.
2. Upload the same file to the main portfolio chat. If you uploaded an older copy before, tell the chat to use this one instead.
3. Do one step at a time, and only move on when its checkpoint passes.

### For the main portfolio chat
- Your job is to guide Snehan through the seven steps in section 5, one step per message.
- For each step, give Snehan a short prompt to paste into Claude Code. **Do not copy the code into that prompt.** Tell Claude Code to read it from the file, for example: *"Read DATA_STORY_HERO.md in this folder. Do Step 1 only, then stop at the checkpoint."*
- **If Snehan already started with an older copy of this file:** Steps 1 to 4 have not changed, so keep that work and continue. The new part is Step 5 (the signature). The old Steps 5 and 6 are now Steps 6 and 7.
- Explain each step in plain English. Snehan is a data scientist and newer to React and Next.js.

### For Claude Code
- Follow `CLAUDE.md` as usual: one step, one checkpoint, then wait for Snehan.
- The code in this file is finished and tested. **Copy it exactly. Do not rewrite, shorten or "improve" it.**
- If a file you are about to replace has changed since commit `318d2f6`, keep the newer content and merge this change into it. Show Snehan what you merged.
- Snehan has seen a preview of this design and approved it. It changes two parts of `PORTFOLIO_SPEC.md` (Signature visual, and Motion). Step 6 updates the spec, so do not stop to ask about that.

## 2. What we are building

The page layout, colours, fonts and wording stay the same. Only the effects change. The one size difference: the small "Snehan" above the headline becomes a signature about 45px taller, so everything below it moves down a little.

**Hero animation.** Glowing amber particles (3,000 on desktop, 1,500 on phones) fly in and spell the headline. Then they move to the right side and play the five steps of a data science project, in a loop:

| Step | Caption | What it shows |
|---|---|---|
| 1. Cleaning | Cleaning: messy data put in order | A messy cloud snaps into a neat cube |
| 2. Exploring | Exploring: seeing the shape of the data | Values rain down into a histogram, then a bell curve draws over it |
| 3. Grouping | Grouping: finding hidden clusters | One mixed disc separates into five clusters |
| 4. Training | Training: a model learns from its errors | A ball rolls down an error surface (gradient descent) |
| 5. Predicting | Predicting: fitting a regression model | A sheet swings until it fits the data points |

**Signature.** Above the headline, a small noisy line chart draws itself, then bends into "Snehan" in handwriting. After that a light runs along the name every four seconds. It starts about 1.7 seconds after the page opens, when the headline is done.

**Controls.** Five small dots jump to a step. One pause button stops the particles and the signature together.

**Skill tags.** Pointing at, tapping or tabbing to a tag (Python, SQL, Power BI and so on) makes the particles spell that word in 3D.

**Featured project cards.** They tilt towards the mouse with a soft light. Their drawings move: the bars grow, the clock spins and the empty chair fills, and code types itself on the laptop.

## 3. Rules that must stay true

- Particles stay inside the hero. They never follow the mouse, never fly to the project cards and never react to scrolling. They only react when the pointer is over the graphic itself.
- The animation is about data science only. Do not add a globe, dancer, clock, name box, neural network or project-specific shapes.
- The signature is the only name animation. It stays above the headline, at 270 x 72 pixels, and it is not repeated in the header or footer.
- Do not change the text, layout, colours, fonts, header, footer or any other page.
- No new packages. This work removes three packages and adds none.
- It is a plain 2D canvas. Do not switch it to WebGL or three.js: the old hero was blank in browsers without WebGL.
- With reduced motion turned on, nothing moves: visitors see one finished picture and the finished signature, and the dots and tags still work.
- The headline is a real `<h1>` in the HTML, so it works without JavaScript and for search engines. The name is also real text in the HTML, hidden visually, for screen readers.

## 4. Files

| Action | File |
|---|---|
| Add | `app/lib/particles/scenes.ts` |
| Add | `app/lib/particles/stage.ts` |
| Add, then edit in Step 5 | `app/components/ParticleFrame.tsx` |
| Add | `app/components/TiltCard.tsx` |
| Add | `app/lib/signature.ts` |
| Add | `app/components/SignatureName.tsx` |
| Replace, then edit in Step 5 | `app/components/Hero.tsx` |
| Replace | `app/components/TechStackTags.tsx` |
| Replace | `app/components/FeaturedProjects.tsx` |
| Replace | `app/components/banners/DissertationIllustration.tsx` |
| Replace | `app/components/banners/NtpfIllustration.tsx` |
| Replace | `app/components/banners/GraduateTrackerIllustration.tsx` |
| Add to the end | `app/globals.css` |
| Update | `PORTFOLIO_SPEC.md`, `.claude/agents/design-system-builder.md` |
| Delete | `HeroVisual.tsx`, `NetworkGraph.tsx`, `ParticleField3D.tsx`, `ParticleHeadline.tsx` (all in `app/components/`) |

## 5. Steps

### Step 1: New branch and the animation engine

*Subagent: design-system-builder*

Start from a clean, up-to-date `main`, so the live site is not touched:

```bash
git status
git checkout main
git pull
git checkout -b data-story-hero
npm install
```

If `git status` shows unsaved work, stop and ask Snehan before switching.

Then add these two files. `scenes.ts` says where each particle should be. `stage.ts` moves and draws them.

**File: `app/lib/particles/scenes.ts`**

```ts
// The five steps of a data science project, drawn with particles.
// Each scene answers one question: where should particle `i` of `n` be, `t` seconds in?

/** x, y (up), z (towards the viewer), brightness 0-1. Reused between calls to avoid garbage. */
export type Point = [x: number, y: number, z: number, glow: number];

/** Two fixed random numbers (0-1) per particle, so its place in a scene stays the same. */
export type Seed = { a: number; b: number };

export type Scene = {
  name: string;
  label: string;
  /** How long the scene stays on screen before the next one. */
  seconds: number;
  /** Camera: starting turn, how far it sways, and tilt (radians). */
  yaw: number;
  sway: number;
  pitch: number;
  /** How tightly particles stick to their target. */
  stiffness: number;
  init: (n: number) => void;
  /** Runs once per frame, before the particles are placed. */
  frame?: (t: number) => void;
  place: (i: number, n: number, t: number, out: Point, seed: Seed) => void;
};

const TAU = Math.PI * 2;
const random = Math.random;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);

export function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** 1. Cleaning: a messy cloud snaps into a tidy cube, one slice at a time. */
function cleaning(): Scene {
  let side = 1;
  return {
    name: "Cleaning",
    label: "Cleaning: messy data put in order",
    seconds: 9,
    yaw: 0.6,
    sway: 0.5,
    pitch: 0.5,
    stiffness: 1.2,
    init(n) {
      side = Math.ceil(Math.cbrt(n));
    },
    place(i, _n, t, out, seed) {
      const col = i % side;
      const row = Math.floor(i / side) % side;
      const layer = Math.floor(i / side / side);
      const gap = 1.25 / (side - 1);
      const middle = (side - 1) / 2;
      const tidy = smooth(clamp((t - 2.2 - (col / side) * 1.7) / 0.7, 0, 1));

      const angle = seed.a * TAU + t * (0.5 + seed.b);
      const radius = 0.35 + seed.b * 0.95;
      out[0] = mix(Math.cos(angle) * radius, (col - middle) * gap, tidy);
      out[1] = mix(Math.sin(seed.a * 37 + t * 1.3) * 0.62, (row - middle) * gap, tidy);
      out[2] = mix(Math.sin(angle) * radius, (layer - middle) * gap, tidy);

      // A bright slice sweeps through the finished cube.
      const inSweep = Math.abs(((t * 0.45) % 1.6) * side - col) < 0.9;
      out[3] = tidy > 0.9 && inSweep ? 1 : 0.3;
    },
  };
}

/** 2. Exploring: values rain down into a histogram, then its bell curve lights up. */
function exploring(): Scene {
  const BIN = 0.145;
  const FLOOR = -0.6;
  const TOP = 0.98;
  const height = (x: number) => 1.3 * Math.exp((-x * x) / 0.42);
  let points: { x: number; up: number; z: number; delay: number }[] = [];
  return {
    name: "Exploring",
    label: "Exploring: seeing the shape of the data",
    seconds: 9,
    yaw: -0.3,
    sway: 0.4,
    pitch: 0.2,
    stiffness: 2.2,
    init(n) {
      // Taller bars get proportionally more particles.
      const bins: number[] = [];
      for (let b = -8; b <= 8; b++) {
        const share = Math.max(1, Math.round(height(b * BIN) * 40));
        for (let k = 0; k < share; k++) bins.push(b);
      }
      points = Array.from({ length: n }, () => {
        const x = bins[Math.floor(random() * bins.length)] * BIN;
        const onSide = random() < 0.5;
        const sign = random() < 0.5 ? -1 : 1;
        return {
          x: x + (onSide ? sign * 0.055 : (random() - 0.5) * 0.11),
          up: random() * height(x),
          z: onSide ? (random() - 0.5) * 0.3 : sign * 0.15,
          delay: random() * 0.5,
        };
      });
    },
    place(i, n, t, out, seed) {
      // The last 14% wait at the top, then draw the curve from left to right.
      if (i / n > 0.86) {
        const x = (seed.a - 0.5) * 2.6;
        const drawn = (t - 4.4) * 1.1 - seed.a > 0;
        out[0] = x;
        out[1] = drawn ? height(x) + FLOOR + 0.05 : TOP + (seed.b - 0.5) * 0.12;
        out[2] = drawn ? 0.17 : (seed.b - 0.5) * 0.3;
        out[3] = drawn ? 1 : 0.3;
        return;
      }
      const p = points[i];
      const falling = Math.max(0, t - (0.5 + p.up * 2.3 + p.delay));
      const settled = clamp(falling / 0.5, 0, 1);
      const hovering = p.x * 0.75 + Math.sin(seed.b * TAU + t * 2) * 0.1;
      out[0] = mix(hovering, p.x, settled);
      out[1] =
        falling > 0
          ? Math.max(p.up + FLOOR, TOP - 2.6 * falling * falling)
          : TOP + (seed.b - 0.5) * 0.14;
      out[2] = p.z;
      out[3] = 0.3;
    },
  };
}

/** 3. Grouping: one mixed disc separates into the five clusters hidden in it. */
function grouping(): Scene {
  const CENTRES = [
    [-0.86, 0.34, 0.2],
    [0.02, 0.58, -0.45],
    [0.88, 0.26, 0.15],
    [-0.42, -0.44, -0.3],
    [0.5, -0.46, 0.45],
  ];
  let points: { x: number; y: number; z: number; group: number; ring: boolean }[] = [];
  return {
    name: "Grouping",
    label: "Grouping: finding hidden clusters",
    seconds: 9,
    yaw: 0.3,
    sway: 0.7,
    pitch: 0.34,
    stiffness: 1.2,
    init(n) {
      const spread = () => (random() + random() + random() - 1.5) * 0.36;
      points = Array.from({ length: n }, (_, i) => {
        const group = i % CENTRES.length;
        const [x, y, z] = CENTRES[group];
        const ring = i % 9 === 0;
        const angle = random() * TAU;
        return ring
          ? {
              x: x + Math.cos(angle) * 0.36,
              y: y + Math.sin(angle) * 0.09,
              z: z + Math.sin(angle) * 0.34,
              group,
              ring,
            }
          : { x: x + spread(), y: y + spread(), z: z + spread(), group, ring };
      });
    },
    place(i, _n, t, out, seed) {
      const p = points[i];
      const apart = smooth(clamp((t - 1.8 - p.group * 0.35) / 1.3, 0, 1));
      const angle = seed.a * TAU + t * 0.5;
      const radius = 0.15 + Math.sqrt(seed.b) * 0.95;
      const thickness = (((seed.a * 53) % 1) - 0.5) * 0.5 * (1.1 - radius);
      out[0] = mix(Math.cos(angle) * radius, p.x, apart);
      out[1] = mix(thickness, p.y, apart);
      out[2] = mix(Math.sin(angle) * radius, p.z, apart);
      out[3] = p.ring && apart > 0.9 ? 0.9 : p.group % 2 ? 0.65 : 0.3;
    },
  };
}

/** 4. Training: gradient descent. A ball rolls down an error surface to its low point. */
function training(): Scene {
  const STEPS = 130;
  const RUN_SECONDS = 3.6;
  const STARTS = [
    [1.12, -0.88],
    [-1.14, 0.86],
    [1.1, 0.9],
  ];
  const error = (x: number, z: number) =>
    0.42 * (x * x * 0.62 + z * z) + 0.13 * Math.sin(3.1 * x + 0.6) * Math.cos(2.9 * z) - 0.42;
  let grid: [number, number][] = [];
  let runs: [number, number][][] = [];
  let path: [number, number][] = [];
  let step = 0;
  return {
    name: "Training",
    label: "Training: a model learns from its errors",
    seconds: 11,
    yaw: -0.55,
    sway: 0.45,
    pitch: 0.62,
    stiffness: 1.5,
    init() {
      grid = [];
      for (let j = 0; j < 17; j++)
        for (let i = 0; i < 84; i++) grid.push([(i / 83 - 0.5) * 2.4, (j / 16 - 0.5) * 1.9]);
      for (let i = 0; i < 21; i++)
        for (let j = 0; j < 64; j++) grid.push([(i / 20 - 0.5) * 2.4, (j / 63 - 0.5) * 1.9]);
      shuffle(grid);

      // Real gradient descent with momentum, worked out once per starting corner.
      const h = 0.01;
      const rate = 0.018;
      runs = STARTS.map(([startX, startZ]) => {
        let x = startX;
        let z = startZ;
        let vx = 0;
        let vz = 0;
        const steps: [number, number][] = [];
        for (let k = 0; k < STEPS; k++) {
          steps.push([x, z]);
          vx = vx * 0.86 - ((error(x + h, z) - error(x - h, z)) / (2 * h)) * rate;
          vz = vz * 0.86 - ((error(x, z + h) - error(x, z - h)) / (2 * h)) * rate;
          x = clamp(x + vx, -1.2, 1.2);
          z = clamp(z + vz, -0.95, 0.95);
        }
        return steps;
      });
      path = runs[0];
    },
    frame(t) {
      const elapsed = Math.max(0, t - 0.6);
      path = runs[Math.floor(elapsed / RUN_SECONDS) % runs.length];
      step = clamp((elapsed % RUN_SECONDS) / 2.7, 0, 1) * (STEPS - 1);
    },
    place(i, n, _t, out, seed) {
      const share = i / n;
      if (share < 0.82) {
        const [x, z] = grid[i % grid.length];
        out[0] = x;
        out[1] = error(x, z);
        out[2] = z;
        out[3] = 0.25;
        return;
      }
      const isBall = share > 0.92; // the rest draw the trail behind it
      const [x, z] = path[Math.floor(isBall ? step : step * seed.a)];
      out[0] = x;
      out[1] = error(x, z) + 0.02;
      out[2] = z;
      out[3] = 1;
      if (isBall) {
        const angle = seed.a * TAU;
        const v = 1 - 2 * seed.b;
        const radius = Math.sqrt(1 - v * v) * 0.07;
        out[0] += Math.cos(angle) * radius;
        out[1] += 0.07 + v * 0.07;
        out[2] += Math.sin(angle) * radius;
      }
    },
  };
}

/** 5. Predicting: a sheet swings until it fits the points. Threads show the errors. */
function predicting(): Scene {
  // A prime number of points, so the glow (every 4th particle) is spread evenly.
  const COUNT = 61;
  let points: [number, number, number][] = [];
  let slopeX = 0;
  let slopeZ = 0;
  let offset = 0;
  const sheet = (x: number, z: number) => slopeX * x + slopeZ * z + offset;
  return {
    name: "Predicting",
    label: "Predicting: fitting a regression model",
    seconds: 10,
    yaw: -0.35,
    sway: 0.35,
    pitch: 0.62,
    stiffness: 1.6,
    init() {
      points = Array.from({ length: COUNT }, () => {
        const x = (random() - 0.5) * 2.2;
        const z = (random() - 0.5) * 1.5;
        return [x, 0.46 * x + 0.2 * z + (random() + random() - 1) * 0.34, z];
      });
    },
    frame(t) {
      const elapsed = Math.max(0, t - 1.4);
      const swing = Math.exp(-1.05 * elapsed);
      slopeX = 0.46 - 0.86 * swing * Math.cos(2.6 * elapsed);
      slopeZ = 0.2 - 0.4 * swing * Math.cos(2.1 * elapsed);
      offset = 0.3 * swing * Math.cos(2.3 * elapsed);
    },
    place(i, n, _t, out, seed) {
      const share = i / n;
      const [px, py, pz] = points[i % COUNT];
      if (share < 0.4) {
        const angle = seed.a * TAU;
        const v = 1 - 2 * seed.b;
        const radius = Math.sqrt(1 - v * v) * 0.034;
        out[0] = px + Math.cos(angle) * radius;
        out[1] = py + v * 0.034;
        out[2] = pz + Math.sin(angle) * radius;
        out[3] = 1;
      } else if (share < 0.82) {
        const alongX = i % 2 === 1;
        const lines = alongX ? 14 : 20;
        const line = Math.round(seed.b * lines) / lines - 0.5;
        const x = (alongX ? seed.a - 0.5 : line) * 2.5;
        const z = (alongX ? line : seed.a - 0.5) * 1.8;
        out[0] = x;
        out[1] = sheet(x, z);
        out[2] = z;
        out[3] = 0.3;
      } else {
        out[0] = px;
        out[1] = mix(py, sheet(px, pz), seed.a);
        out[2] = pz;
        out[3] = 0.4;
      }
    },
  };
}

/** What the page needs to know about each scene, in playing order. */
export const SCENES = [cleaning, exploring, grouping, training, predicting].map((make) => {
  const { name, label } = make();
  return { name, label };
});

/** Fresh scenes for one running stage. */
export function createScenes(n: number): Scene[] {
  const scenes = [cleaning(), exploring(), grouping(), training(), predicting()];
  scenes.forEach((s) => s.init(n));
  return scenes;
}
```

**File: `app/lib/particles/stage.ts`**

```ts
import { clamp, createScenes, shuffle, type Point, type Scene, type Seed } from "./scenes";

// Draws the hero particles on one plain 2D canvas (no WebGL, so it works everywhere).
// Order of play: particles fly in and spell the headline, then become the scenes.

type Particle = Seed & {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  pull: number;
  curl: 1 | -1;
  size: number;
  bright: number;
  depth: number;
  glow: number;
};

type Phase = "scatter" | "headline" | "live";

type Options = {
  canvas: HTMLCanvasElement;
  /** The real <h1>. Hidden for about 1.5s while the particles spell it. */
  headline: HTMLElement;
  /** The box the shapes are drawn in, and the only place the pointer affects them. */
  frame: HTMLElement;
  /** Tells the page what is showing, so the caption and dots match. */
  onChange: (scene: number, word: string | null) => void;
};

const DESKTOP_PARTICLES = 3000;
const PHONE_PARTICLES = 1500;
const STEP_MS = 1000 / 60;
const HEADLINE_MS = 1500;
const RELEASE_MS = 1750;
const FONT_WAIT_MS = 1200;
const SAFETY_MS = 3200;
const WORD_MS = 8000;
const POINTER_RADIUS = 85;
const BURST_RADIUS = 340;
/** The moment of each scene shown when nothing may move. */
const STILL_SECONDS = 6;
const OFFSCREEN = -10_000;
// --accent, and a paler version of it for highlights
const AMBER = "232,163,61";
const PALE = "255,226,170";

export class ParticleStage {
  private readonly canvas: HTMLCanvasElement;
  private readonly headline: HTMLElement;
  private readonly frame: HTMLElement;
  private readonly onChange: Options["onChange"];

  private ctx: CanvasRenderingContext2D | null = null;
  private width = 0;
  private height = 0;
  private particles: Particle[] = [];
  private scenes: Scene[] = [];
  private spark: HTMLCanvasElement | null = null;

  private phase: Phase = "scatter";
  private phaseStart = 0;
  private sceneIndex = 0;
  private sceneStart = 0;
  private word: string | null = null;
  private readonly words = new Map<string, Point[]>();
  private headlineDots: [number, number][] = [];
  private stiffness = 1;

  private pointerX = OFFSCREEN;
  private pointerY = OFFSCREEN;
  private raf = 0;
  private lastTick = 0;
  private carry = 0;
  private visible = true;
  private reduced: boolean;
  private pausedAt: number | null = null;
  private destroyed = false;
  private wordTimer: ReturnType<typeof setTimeout> | undefined;
  private safetyTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly cleanups: (() => void)[] = [];

  constructor({ canvas, headline, frame, onChange }: Options) {
    this.canvas = canvas;
    this.headline = headline;
    this.frame = frame;
    this.onChange = onChange;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = motion.matches;

    this.resize();
    this.listen(motion);

    if (this.reduced) {
      this.phase = "live";
      this.drawStill();
    } else {
      this.playIntro();
    }
  }

  // ---- Called by the page ----

  showScene(index: number) {
    this.sceneIndex = index;
    this.setWord(null);
  }

  showWord(text: string) {
    if (!this.words.has(text)) this.words.set(text, this.wordPoints(text));
    this.setWord(text);
    this.wordTimer = setTimeout(() => this.hideWord(), WORD_MS);
  }

  hideWord() {
    if (this.word) this.setWord(null);
  }

  pause() {
    if (this.pausedAt !== null) return;
    this.pausedAt = performance.now();
    this.stop();
    this.finishIntro();
  }

  resume() {
    if (this.pausedAt === null) return;
    // Carry on from where the scene was, not from where it would have been.
    this.sceneStart += performance.now() - this.pausedAt;
    this.pausedAt = null;
    this.start();
  }

  destroy() {
    this.destroyed = true;
    this.stop();
    clearTimeout(this.wordTimer);
    clearTimeout(this.safetyTimer);
    this.cleanups.forEach((undo) => undo());
    this.headline.style.opacity = "";
    this.headline.style.transition = "";
  }

  // ---- Intro ----

  private playIntro() {
    this.headline.style.opacity = "0";
    this.phaseStart = performance.now();
    // Whatever goes wrong, the headline is never left hidden.
    this.safetyTimer = setTimeout(() => {
      this.headline.style.opacity = "1";
    }, SAFETY_MS);

    // next/font renames font families, so the name is read from the page, never typed in.
    const family = getComputedStyle(this.headline).fontFamily;
    const fonts = Promise.all([
      document.fonts.load(`600 48px ${family}`),
      document.fonts.load(`700 48px ${family}`),
    ]).catch(() => undefined);
    const timeout = new Promise((done) => setTimeout(done, FONT_WAIT_MS));
    Promise.race([fonts, timeout]).then(() => {
      if (this.destroyed || this.phase !== "scatter") return;
      this.headlineDots = this.traceHeadline();
      this.phase = "headline";
      this.phaseStart = performance.now();
    });
    this.start();
  }

  private finishIntro() {
    if (this.phase === "live") return;
    this.headline.style.opacity = "1";
    this.phase = "live";
    this.sceneStart = performance.now();
    if (this.isStill()) this.drawStill();
  }

  /** Finds the dots that make up the headline exactly where the browser wrapped it. */
  private traceHeadline(): [number, number][] {
    const node = this.headline.firstChild;
    const box = this.headline.getBoundingClientRect();
    const origin = this.canvas.getBoundingClientRect();
    const sample = document.createElement("canvas");
    sample.width = Math.ceil(box.width);
    sample.height = Math.ceil(box.height);
    const ctx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx || !(node instanceof Text) || !sample.width || !sample.height) return [];

    const style = getComputedStyle(this.headline);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = ctx.measureText("Hg");
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = metrics;
    for (const match of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const word = range.getBoundingClientRect();
      const baseline = word.top - box.top + (word.height - up - down) / 2 + up;
      ctx.fillText(match[0], word.left - box.left, baseline);
    }

    const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
    const dots: [number, number][] = [];
    for (let y = 0; y < sample.height; y += 2)
      for (let x = 0; x < sample.width; x += 2)
        if (pixels[(y * sample.width + x) * 4 + 3] > 120)
          dots.push([x + box.left - origin.left, y + box.top - origin.top]);
    return shuffle(dots);
  }

  private wordPoints(text: string): Point[] {
    const W = 640;
    const H = 200;
    const sample = document.createElement("canvas");
    sample.width = W;
    sample.height = H;
    const ctx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    const family = getComputedStyle(this.headline).fontFamily;
    const setSize = (size: number) => {
      ctx.font = `700 ${size}px ${family}`;
    };
    setSize(170);
    setSize(Math.min(170, (170 * 600) / ctx.measureText(text).width));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, 104);

    const pixels = ctx.getImageData(0, 0, W, H).data;
    const dots: [number, number][] = [];
    for (let y = 0; y < H; y += 2)
      for (let x = 0; x < W; x += 2)
        if (pixels[(y * W + x) * 4 + 3] > 130) dots.push([(x - W / 2) / 235, (H / 2 - y) / 235]);
    if (!dots.length) return [];
    return Array.from({ length: 3400 }, (_, i): Point => {
      const [x, y] = dots[Math.floor(Math.random() * dots.length)];
      // Three in four sit on the front face, the rest give the letters some depth.
      return i % 4 ? [x, y, 0.07, 0.7] : [x, y, (Math.random() - 0.5) * 0.3, 0.05];
    });
  }

  // ---- State ----

  private isStill() {
    return this.reduced || this.pausedAt !== null;
  }

  private setWord(word: string | null) {
    clearTimeout(this.wordTimer);
    this.word = word;
    this.onChange(this.sceneIndex, word);
    this.sceneStart = performance.now();
    if (this.isStill()) {
      if (this.pausedAt !== null) this.pausedAt = this.sceneStart;
      this.drawStill();
    } else {
      this.scatterALittle();
    }
  }

  private scatterALittle() {
    if (this.phase !== "live") return;
    for (const p of this.particles) {
      const angle = Math.random() * Math.PI * 2;
      const force = Math.random() * 7;
      p.vx += Math.cos(angle) * force;
      p.vy += Math.sin(angle) * force;
    }
  }

  private listen(motion: MediaQueryList) {
    const on = <E extends Event>(target: EventTarget, type: string, run: (e: E) => void) => {
      const handler = run as EventListener;
      target.addEventListener(type, handler);
      this.cleanups.push(() => target.removeEventListener(type, handler));
    };

    on(motion, "change", () => {
      this.reduced = motion.matches;
      if (this.reduced) {
        this.stop();
        this.finishIntro();
        this.drawStill();
      } else {
        this.start();
      }
    });

    // The pointer only nudges particles while it is over the graphic. They never follow it.
    on<PointerEvent>(this.frame, "pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const box = this.canvas.getBoundingClientRect();
      this.pointerX = e.clientX - box.left;
      this.pointerY = e.clientY - box.top;
    });
    on(this.frame, "pointerleave", () => {
      this.pointerX = this.pointerY = OFFSCREEN;
    });
    on<PointerEvent>(this.frame, "pointerdown", (e) => {
      if (this.isStill()) return;
      const box = this.canvas.getBoundingClientRect();
      this.burst(e.clientX - box.left, e.clientY - box.top);
    });

    const resize = new ResizeObserver(() => {
      this.resize();
      if (this.isStill()) this.drawStill();
    });
    resize.observe(this.canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.start();
      else this.stop();
    });
    visibility.observe(this.canvas);
    this.cleanups.push(
      () => resize.disconnect(),
      () => visibility.disconnect()
    );
  }

  private burst(x: number, y: number) {
    for (const p of this.particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const distance = Math.hypot(dx, dy) + 1;
      if (distance > BURST_RADIUS) continue;
      const force = (1 - distance / BURST_RADIUS) * 34;
      p.vx += (dx / distance) * force + (Math.random() - 0.5) * 6;
      p.vy += (dy / distance) * force + (Math.random() - 0.5) * 6;
    }
  }

  private resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    if (!this.width || !this.height) return;
    const phone = this.width < 700;
    const ratio = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5);
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.ctx = this.canvas.getContext("2d");
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (this.particles.length) return;

    const n = phone ? PHONE_PARTICLES : DESKTOP_PARTICLES;
    this.particles = Array.from({ length: n }, (_, i): Particle => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      targetX: 0,
      targetY: 0,
      a: Math.random(),
      b: Math.random(),
      pull: 0.03 + Math.random() * 0.055,
      curl: i % 2 ? 1 : -1,
      size: 0.7 + Math.random() * Math.random() * 0.9,
      bright: 0,
      depth: 0,
      glow: 0,
    }));
    this.scenes = createScenes(n);
    this.spark = makeSpark();
  }

  // ---- Animation loop ----

  private start() {
    if (this.raf || this.destroyed || !this.visible || this.isStill()) return;
    this.lastTick = 0;
    this.raf = requestAnimationFrame(this.tick);
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private readonly tick = (now: number) => {
    this.advance(now);
    // Same speed on 60Hz and 120Hz screens; at most 3 steps after a slow frame.
    const elapsed = this.lastTick ? now - this.lastTick : STEP_MS;
    const steps = Math.min(3, Math.floor((this.carry + elapsed) / STEP_MS));
    this.carry = Math.min(STEP_MS, this.carry + elapsed - steps * STEP_MS);
    this.lastTick = now;
    this.aim(now);
    for (let i = 0; i < steps; i++) this.move();
    this.paint();
    this.raf = requestAnimationFrame(this.tick);
  };

  private advance(now: number) {
    if (this.phase === "headline") {
      const age = now - this.phaseStart;
      if (age > HEADLINE_MS) {
        this.headline.style.transition = "opacity 0.45s";
        this.headline.style.opacity = "1";
      }
      if (age > RELEASE_MS) {
        this.phase = "live";
        this.sceneStart = now;
        this.scatterALittle();
      }
    } else if (this.phase === "live" && !this.word) {
      const scene = this.scenes[this.sceneIndex];
      if (now - this.sceneStart > scene.seconds * 1000)
        this.showScene((this.sceneIndex + 1) % this.scenes.length);
    }
  }

  /** Decides where every particle wants to be. */
  private aim(now: number) {
    const scene = this.scenes[this.sceneIndex];
    if (!scene) return;

    if (this.phase === "scatter") {
      for (const p of this.particles) {
        p.targetX = p.x + p.vx * 8;
        p.targetY = p.y + p.vy * 8;
        p.bright = 0.3;
        p.depth = 0.5;
        p.glow = 0.8;
      }
      return;
    }
    if (this.phase === "headline" && this.headlineDots.length) {
      this.stiffness = 1;
      this.particles.forEach((p, i) => {
        [p.targetX, p.targetY] = this.headlineDots[i % this.headlineDots.length];
        p.bright = 0.8;
        p.depth = 0.9;
        p.glow = 0.14;
      });
      return;
    }

    const origin = this.canvas.getBoundingClientRect();
    const box = this.frame.getBoundingClientRect();
    const centreX = box.left - origin.left + box.width / 2;
    const centreY = box.top - origin.top + box.height / 2 - 8;
    const scale = Math.min(box.width / 2.75, box.height / 2);

    const points = this.word ? this.words.get(this.word) : undefined;
    const t = this.isStill() ? STILL_SECONDS : Math.max(0, (now - this.sceneStart) / 1000);
    const yaw = points
      ? Math.sin(this.isStill() ? 0 : now / 900) * 0.32
      : scene.yaw + Math.sin(t * 0.42) * scene.sway;
    const pitch = points ? 0.08 : scene.pitch;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    this.stiffness = points ? 1 : scene.stiffness;
    if (!points) scene.frame?.(t);

    const at: Point = [0, 0, 0, 0];
    const n = this.particles.length;
    for (let i = 0; i < n; i++) {
      const p = this.particles[i];
      if (points?.length) [at[0], at[1], at[2], at[3]] = points[i % points.length];
      else scene.place(i, n, t, at, p);

      // Turn the 3D point, then flatten it with a little perspective.
      const x = at[0] * cosY + at[2] * sinY;
      const z = -at[0] * sinY + at[2] * cosY;
      const y = at[1] * cosP - z * sinP;
      const near = at[1] * sinP + z * cosP;
      const zoom = (scale * 6) / (6 - near);
      p.targetX = centreX + x * zoom;
      p.targetY = centreY - y * zoom;
      p.bright = at[3];
      p.depth = clamp((near + 1.1) / 2.2, 0, 1);
      p.glow = points ? 0.13 : at[3] > 0.6 ? 0.4 : 0.1;
    }
  }

  private move() {
    const live = this.phase === "live";
    for (const p of this.particles) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const distance = Math.hypot(dx, dy);
      const pull = distance > 160 ? p.pull * 0.21 : p.pull * 0.85 * this.stiffness;
      p.vx += dx * pull;
      p.vy += dy * pull;
      if (distance > 110) {
        // Long journeys curve instead of going straight.
        p.vx -= (dy / distance) * p.curl * 0.9;
        p.vy += (dx / distance) * p.curl * 0.9;
      }
      if (live) {
        const ax = p.x - this.pointerX;
        const ay = p.y - this.pointerY;
        const gap = Math.hypot(ax, ay) + 0.1;
        if (gap < POINTER_RADIUS) {
          const push = (1 - gap / POINTER_RADIUS) * 5.2;
          p.vx += (ax / gap) * push;
          p.vy += (ay / gap) * push;
        }
      }
      p.vx *= 0.8;
      p.vy *= 0.8;
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  private paint() {
    const { ctx, spark } = this;
    if (!ctx || !spark) return;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = "lighter";

    // Streaks behind fast particles
    ctx.strokeStyle = `rgba(${AMBER},0.3)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const p of this.particles) {
      if (p.vx * p.vx + p.vy * p.vy < 22) continue;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8);
    }
    ctx.stroke();

    // Dots, drawn in six batches (2 colours x 3 depths) because that is much faster
    for (const pale of [false, true]) {
      [0.38, 0.66, 0.95].forEach((alpha, level) => {
        ctx.fillStyle = `rgba(${pale ? PALE : AMBER},${alpha})`;
        ctx.beginPath();
        for (const p of this.particles) {
          if (p.bright > 0.6 !== pale || Math.min(2, Math.floor(p.depth * 3)) !== level) continue;
          const r = p.size * (0.75 + p.depth * 0.6);
          ctx.rect(p.x - r, p.y - r, r * 2, r * 2);
        }
        ctx.fill();
      });
    }

    // A soft glow on every fourth particle
    for (let i = 0; i < this.particles.length; i += 4) {
      const p = this.particles[i];
      const r = 6 + p.size * 4;
      ctx.globalAlpha = Math.min(0.85, p.glow + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.05);
      ctx.drawImage(spark, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /** One finished picture with no movement: reduced motion, or paused. */
  private drawStill() {
    this.phase = "live";
    this.aim(0);
    for (const p of this.particles) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.vx = p.vy = 0;
    }
    this.paint();
  }
}

function makeSpark() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fade = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    fade.addColorStop(0, "rgba(255,205,120,0.75)");
    fade.addColorStop(0.3, `rgba(${AMBER},0.26)`);
    fade.addColorStop(1, `rgba(${AMBER},0)`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 32, 32);
  }
  return canvas;
}
```

**Checkpoint:** run `npm run lint` and `npm run build`. Both pass. The site looks the same as before, because nothing uses these files yet.

**Commit:** `feat(hero): add data science particle scenes`

---

### Step 2: Put the animation in the hero

*Subagent: design-system-builder*

**File: `app/components/ParticleFrame.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { SCENES } from "../lib/particles/scenes";
import { ParticleStage as Stage } from "../lib/particles/stage";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

export type StageHandle = Pick<Stage, "showScene" | "showWord" | "hideWord" | "pause" | "resume">;

/** Connects the hero's elements to the particle drawing code, and cleans up after it. */
export function useParticleStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<StageHandle>(null);
  const [showing, setShowing] = useState<{ scene: number; word: string | null }>({
    scene: 0,
    word: null,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const headline = headlineRef.current;
    const frame = frameRef.current;
    if (!canvas || !headline || !frame) return;
    const stage = new Stage({
      canvas,
      headline,
      frame,
      onChange: (scene, word) => setShowing({ scene, word }),
    });
    stageRef.current = stage;
    return () => {
      stageRef.current = null;
      stage.destroy();
    };
  }, []);

  return { canvasRef, headlineRef, frameRef, stageRef, ...showing };
}

/** The box the shapes appear in, with its caption, step dots and pause button. */
export default function ParticleFrame({
  frameRef,
  stageRef,
  scene,
  word,
}: {
  frameRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<StageHandle | null>;
  scene: number;
  word: string | null;
}) {
  const reducedMotion = useReducedMotionAfterHydration();
  const [paused, setPaused] = useState(false);
  const caption = word ?? SCENES[scene].label;

  function togglePause() {
    if (paused) stageRef.current?.resume();
    else stageRef.current?.pause();
    setPaused(!paused);
  }

  return (
    <div className="relative h-64 w-full max-sm:mb-6 sm:h-80">
      <div ref={frameRef} role="img" aria-label={caption} className="absolute inset-0" />

      <p className="absolute inset-x-0 -bottom-[30px] text-center font-mono text-xs text-muted">
        <span className="rounded bg-background px-2 py-0.5">{caption}</span>
      </p>

      <div className="absolute inset-x-0 -bottom-20 flex items-center justify-center">
        <div role="group" aria-label="Choose a step to show" className="flex">
          {SCENES.map(({ name }, i) => {
            const active = i === scene && !word;
            return (
              <ControlButton
                key={name}
                label={name}
                pressed={active}
                onClick={() => stageRef.current?.showScene(i)}
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${
                    active ? "w-5 bg-accent" : "w-2 bg-[#5b6579]"
                  }`}
                />
              </ControlButton>
            );
          })}
        </div>
        {!reducedMotion && (
          <ControlButton
            label={paused ? "Play the animation" : "Pause the animation"}
            onClick={togglePause}
          >
            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-muted">
              {paused ? <path d="M2 1v10l9-5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
            </svg>
          </ControlButton>
        )}
      </div>
    </div>
  );
}

function ControlButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid h-11 w-7 cursor-pointer place-items-center rounded"
    >
      {children}
    </button>
  );
}
```

**File: `app/components/TechStackTags.tsx`**

```tsx
"use client";

import { motion, type Variants } from "framer-motion";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.3 },
  },
};

const tag: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

/** `spell` is a shorter version for the particles, where the full name is too long. */
export type Skill = { name: string; spell?: string };

export default function TechStackTags({
  items,
  onShow,
  onHide,
}: {
  items: Skill[];
  onShow: (word: string) => void;
  onHide: () => void;
}) {
  const shouldReduceMotion = useReducedMotionAfterHydration();

  return (
    <motion.div
      // A new key once the preference is known, so the tags are never left hidden.
      key={shouldReduceMotion ? "still" : "moving"}
      className="flex flex-wrap gap-2"
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      variants={container}
    >
      {items.map(({ name, spell = name }) => (
        <motion.button
          key={name}
          type="button"
          variants={tag}
          aria-label={`${name}: show in the animation`}
          onMouseEnter={() => onShow(spell)}
          onMouseLeave={onHide}
          onFocus={() => onShow(spell)}
          onBlur={onHide}
          onClick={() => onShow(spell)}
          className="cursor-pointer rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-muted transition-[color,background-color,border-color,box-shadow] duration-300 hover:border-accent hover:bg-accent hover:text-background hover:shadow-[0_0_26px_rgba(232,163,61,0.45)] focus-visible:border-accent focus-visible:bg-accent focus-visible:text-background"
        >
          {name}
        </motion.button>
      ))}
    </motion.div>
  );
}
```

**File: `app/components/Hero.tsx`**

```tsx
"use client";

import Link from "next/link";
import SpotlightSection from "./SpotlightSection";
import Magnetic from "./Magnetic";
import ParticleFrame, { useParticleStage } from "./ParticleFrame";
import TechStackTags, { type Skill } from "./TechStackTags";
import { GITHUB_URL, LINKEDIN_URL } from "../lib/links";

const TECH_STACK: Skill[] = [
  { name: "Python" },
  { name: "R" },
  { name: "SQL" },
  { name: "PostgreSQL / PostGIS", spell: "PostGIS" },
  { name: "Scikit-learn", spell: "scikit" },
  { name: "Streamlit" },
  { name: "Power BI" },
];

export default function Hero() {
  const { canvasRef, headlineRef, frameRef, stageRef, scene, word } = useParticleStage();

  return (
    // overflow-hidden keeps every particle inside the hero
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <SpotlightSection className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-6 py-16 sm:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <div>
            <p className="font-mono text-xl text-accent sm:text-2xl">Snehan</p>
            <h1
              ref={headlineRef}
              className="font-display text-4xl font-semibold leading-tight sm:text-5xl"
            >
              Data Scientist &amp; Analytics Engineer
            </h1>
          </div>

          <p className="max-w-md text-muted">
            MSc Data Science &amp; Analytics. I turn messy, real-world data — job
            postings, survey responses, tourism facilities — into models and
            dashboards people can actually act on.
          </p>

          <TechStackTags
            items={TECH_STACK}
            onShow={(next) => stageRef.current?.showWord(next)}
            onHide={() => stageRef.current?.hideWord()}
          />

          <div className="flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link
                href="/projects"
                className="tap-target rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                View projects
              </Link>
            </Magnetic>
            {/*
              These two get their 44px tap area from padding, not from tap-target:
              positioning them would lift them above the spotlight overlay and change
              how they are drawn. The padding is dropped on keyboard focus so the
              focus ring stays tight around the text.
            */}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-3 py-3 text-sm text-muted transition-colors hover:text-foreground focus-visible:my-0 focus-visible:py-0"
            >
              GitHub
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-3 py-3 text-sm text-muted transition-colors hover:text-foreground focus-visible:my-0 focus-visible:py-0"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <ParticleFrame frameRef={frameRef} stageRef={stageRef} scene={scene} word={word} />
      </SpotlightSection>
    </div>
  );
}
```

**Checkpoint:** run `npm run dev`, open http://localhost:3000 and check:

1. Particles spell the headline, then the normal headline text appears.
2. The five steps play in order, and the caption and the active dot match.
3. Clicking a dot jumps to that step.
4. Pause freezes the picture, and play carries on.
5. Pointing at "SQL" spells SQL. Moving away brings the animation back.
6. Clicking the graphic makes the particles burst, then rebuild.
7. Scrolling down, or moving the mouse over the project cards, does **not** move the particles.
8. The browser console shows no errors or hydration warnings.

**Commit:** `feat(hero): play the data science story in the hero`

---

### Step 3: Bring the project cards to life

*Subagent: page-builder*

**File: `app/components/TiltCard.tsx`**

```tsx
"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

const MAX_TURN = 8; // degrees, left and right
const MAX_LEAN = 6; // degrees, up and down

/**
 * The glowing frame around a featured project card. It tilts towards the mouse and
 * plays the card's drawing (the .anim-* parts in globals.css) on hover, and once
 * when the card first scrolls into view.
 */
export default function TiltCard({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotionAfterHydration();

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(() => play(outer), 500);
      },
      { threshold: 0.65 }
    );
    observer.observe(outer);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  function handleEnter(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    e.currentTarget.classList.add("is-hot");
    play(e.currentTarget);
  }

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const frame = frameRef.current;
    if (!frame || shouldReduceMotion || e.pointerType === "touch") return;
    // Measured on the outer box, which never tilts, so the reading stays steady.
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    frame.style.setProperty("--turn", `${(x - 0.5) * 2 * MAX_TURN}deg`);
    frame.style.setProperty("--lean", `${(0.5 - y) * 2 * MAX_LEAN}deg`);
    frame.style.setProperty("--lift", "-6px");
    frame.style.setProperty("--light-x", `${x * 100}%`);
    frame.style.setProperty("--light-y", `${y * 100}%`);
  }

  function handleLeave(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.classList.remove("is-hot");
    for (const name of ["--turn", "--lean", "--lift"]) frameRef.current?.style.removeProperty(name);
  }

  return (
    <div
      ref={outerRef}
      className="tilt-card h-full"
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={frameRef} className="featured-glow-border h-full">
        {children}
        <div aria-hidden="true" className="tilt-card-light" />
      </div>
    </div>
  );
}

/** Restarts the drawing's CSS animations from the beginning. */
function play(card: HTMLElement) {
  card.classList.remove("is-playing");
  void card.offsetWidth; // makes the browser notice the class was removed
  card.classList.add("is-playing");
}
```

**File: `app/components/FeaturedProjects.tsx`**

```tsx
import { featuredSlugs, projects } from "../lib/projects";
import ProjectCard from "./ProjectCard";
import StagedReveal from "./StagedReveal";
import TiltCard from "./TiltCard";

// Chosen by name in featuredSlugs (see PROJECT_DATA_UPDATE.md "Featured order").
// A misspelt slug fails the build instead of silently showing fewer cards.
const featuredProjects = featuredSlugs.map((slug) => {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown featured project: ${slug}`);
  return project;
});

export default function FeaturedProjects() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-16">
      <StagedReveal>
        <h2 className="font-display text-2xl font-semibold">
          Featured projects
        </h2>
      </StagedReveal>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featuredProjects.map((project, i) => (
          <StagedReveal
            key={project.slug}
            delay={i * 0.12}
            direction={i % 2 === 0 ? "left" : "right"}
          >
            <TiltCard>
              <ProjectCard project={project} />
            </TiltCard>
          </StagedReveal>
        ))}
      </div>
    </section>
  );
}
```

**File: `app/components/banners/DissertationIllustration.tsx`**

```tsx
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
```

**File: `app/components/banners/NtpfIllustration.tsx`**

```tsx
// A waiting room: a wall clock beside a row of chairs, one of them empty.
// Decorative only (the banner is aria-hidden) and drawn without data, so nothing
// here reads as a figure. Chairs sit at lower opacity so the seated people stay
// readable as silhouettes in the same single accent colour.
const CHAIRS = [140, 192, 244, 296];
const SEATED = [true, true, false, true];

export default function NtpfIllustration() {
  return (
    <g fill="var(--accent)">
      <rect x="40" y="124" width="320" height="4" rx="2" />

      {/* wall clock */}
      <circle cx="82" cy="66" r="24" fill="none" stroke="var(--accent)" strokeWidth="5" />
      <g stroke="var(--accent)" strokeWidth="4" strokeLinecap="round">
        <line className="anim-minute" x1="82" y1="66" x2="82" y2="50" />
        <line className="anim-hour" x1="82" y1="66" x2="94" y2="72" />
      </g>

      {CHAIRS.map((x, i) => (
        <g key={x}>
          <g opacity="0.45">
            <rect x={x + 2} y="70" width="36" height="32" rx="4" />
            <rect x={x} y="100" width="40" height="6" rx="2" />
            <rect x={x + 4} y="106" width="4" height="18" />
            <rect x={x + 32} y="106" width="4" height="18" />
          </g>
          {/* The empty chair's patient is only visible while the card plays. */}
          <g className={SEATED[i] ? undefined : "anim-arrive"}>
            <circle cx={x + 20} cy="62" r="9" />
            <path d={`M ${x + 8} 106 L ${x + 10} 80 Q ${x + 10} 74 ${x + 16} 74 L ${x + 24} 74 Q ${x + 30} 74 ${x + 30} 80 L ${x + 32} 106 Z`} />
            <rect x={x + 11} y="106" width="7" height="18" rx="2" />
            <rect x={x + 22} y="106" width="7" height="18" rx="2" />
          </g>
        </g>
      ))}
    </g>
  );
}
```

**File: `app/components/banners/GraduateTrackerIllustration.tsx`**

```tsx
// Flat, single-color silhouette: a person seated at a desk beside an open
// laptop — job-hunting / tech-work theme for the Graduate Job Tracker.
// Person and laptop are kept spatially separate (not overlapping) since two
// same-color shapes merge seamlessly where they overlap — separation is what
// keeps each element individually readable as a silhouette.
// Lines of code that type themselves on the laptop while the card plays.
const CODE = [
  { x: 242, y: 81, width: 34 },
  { x: 248, y: 89, width: 46 },
  { x: 248, y: 97, width: 28 },
  { x: 242, y: 105, width: 40 },
];

export default function GraduateTrackerIllustration() {
  return (
    <g fill="var(--accent)">
      {/* desk, spanning under both the person and the laptop */}
      <rect x="55" y="118" width="290" height="6" rx="2" />

      {/* person: head + seated torso, flush with the desk top */}
      <circle cx="130" cy="52" r="16" />
      <path d="M 108 74 Q 108 70 113 70 L 147 70 Q 152 70 152 74 L 158 118 L 102 118 Z" />

      {/* laptop: upright screen + base tray on the desk */}
      <rect x="235" y="74" width="70" height="44" rx="3" />
      <rect x="222" y="118" width="96" height="6" rx="2" />
      {CODE.map((line, i) => (
        <rect
          key={line.y}
          className="anim-code"
          style={{ animationDelay: `${0.1 + i * 0.4}s` }}
          {...line}
          height="4"
          fill="var(--surface)"
        />
      ))}
    </g>
  );
}
```

**Add this to the end of `app/globals.css`.** Keep everything already in the file.

```css
/* The featured cards tilt towards the mouse. TiltCard.tsx sets the variables. */
.tilt-card {
  perspective: 900px;
}

.tilt-card .featured-glow-border {
  transform: rotateX(var(--lean, 0deg)) rotateY(var(--turn, 0deg))
    translateY(var(--lift, 0px));
  transition:
    transform 0.18s ease-out,
    box-shadow 0.3s;
}

.tilt-card.is-hot .featured-glow-border {
  box-shadow: 0 26px 60px -12px rgba(232, 163, 61, 0.38);
}

/* The whole card lifts here, so the link inside does not lift a second time. */
.tilt-card .featured-glow-border > a:hover {
  translate: none;
}

.tilt-card-light {
  position: absolute;
  inset: 2px;
  border-radius: 7px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
  background: radial-gradient(
    260px circle at var(--light-x, 50%) var(--light-y, 50%),
    rgba(255, 214, 140, 0.2),
    transparent 70%
  );
}

.tilt-card.is-hot .tilt-card-light {
  opacity: 1;
}

/* Moving parts of the card drawings. They only move inside a card that is playing. */
.anim-bar,
.anim-code {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}

.anim-code {
  transform-origin: 0 50%;
}

.anim-code,
.anim-arrive {
  opacity: 0;
}

.anim-minute,
.anim-hour {
  transform-origin: 82px 66px;
}

.is-playing .anim-code,
.is-playing .anim-arrive {
  opacity: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .is-playing .anim-bar {
    animation: bar-grow 1s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  }

  .is-playing .anim-minute {
    animation: hand-turn 2.2s cubic-bezier(0.3, 0, 0.1, 1);
  }

  .is-playing .anim-hour {
    animation: hand-turn 2.2s cubic-bezier(0.3, 0, 0.1, 1) reverse;
  }

  .is-playing .anim-arrive {
    animation: patient-arrive 0.8s 1.3s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  }

  .is-playing .anim-code {
    animation: code-type 0.5s linear backwards;
  }
}

@keyframes bar-grow {
  from {
    transform: scaleY(0);
  }
}

@keyframes hand-turn {
  to {
    transform: rotate(1turn);
  }
}

@keyframes patient-arrive {
  from {
    opacity: 0;
    transform: translateX(70px);
  }
}

@keyframes code-type {
  from {
    transform: scaleX(0);
  }
}
```

**Checkpoint:**

1. Each card on Home tilts towards the mouse, and its drawing plays.
2. Each drawing also plays once when the card first scrolls into view.
3. On `/projects` the cards look exactly as before, and the hospital card still shows one empty chair.

**Commit:** `feat(home): tilt the featured cards and animate their drawings`

---

### Step 4: Remove the old hero code

*Subagent: qa-debugger*

First check that nothing else uses the old files:

```bash
git grep -nE "HeroVisual|NetworkGraph|ParticleField3D|ParticleHeadline|react-three|from .three." -- app
```

The only matches should be inside the four old files themselves. If anything else matches, stop and tell Snehan. Then:

```bash
git rm app/components/HeroVisual.tsx app/components/NetworkGraph.tsx app/components/ParticleField3D.tsx app/components/ParticleHeadline.tsx
npm uninstall three @react-three/fiber @types/three
npm install
```

**Checkpoint:** `npm run lint` and `npm run build` pass, and Home still works.

**Commit** (include `package.json` and `package-lock.json`): `chore: remove the old hero graphic and three.js`

---

### Step 5: Turn the name into a signature

*Subagent: design-system-builder*

`signature.ts` holds the letter shapes and the drawing code. `SignatureName.tsx` puts it on the page.

**File: `app/lib/signature.ts`**

```ts
// Draws "Snehan" as one line: a noisy line chart first, which then bends into handwriting.
// The letter shapes come from EMS Allure (based on Allura, SIL Open Font License).

type Pair = [number, number];
/** x, y, and whether the pen is lifted here (between two letters). */
type InkPoint = { x: number; y: number; lifted: boolean };

/** Size on the page, in pixels. The <canvas> in SignatureName.tsx uses the same size. */
export const SIGNATURE_WIDTH = 270;
export const SIGNATURE_HEIGHT = 72;
/** The moment the name is finished, before the light first runs along it. */
export const SIGNATURE_DONE = 3.4;

const DOTS = 640;
const CHART_POINTS = 41;
const LINE = 2.3;
const LEFT = SIGNATURE_HEIGHT * 0.06;
const LIGHT_LENGTH = 90;
// --accent, and a paler version of it for highlights
const AMBER = "232,163,61";
const PALE = "255,226,170";

const LETTERS: Pair[][] = [
  // S
  [
    [83, 17], [86.5, 11.9], [86.5, 6.2], [79.6, 1.1], [61.7, 3.4], [40.8, 10.1],
    [30.7, 19.7], [30.3, 28.7], [42.3, 34.5], [61.3, 40.3], [73.7, 46.9], [78.7, 54.3],
    [78, 60.8], [73.7, 67.5], [62.1, 76.4], [43.5, 84.2], [18.2, 89.2], [5.4, 87.3],
    [1.2, 82.6], [0, 72.5], [4.3, 63.5], [12.1, 57], [20.9, 52.3], [33.8, 48.5],
  ],
  // n
  [
    [102.8, 48], [89.7, 85.3], [107.2, 65.5], [118, 53.9], [125.7, 49.3], [131.5, 46.9],
    [133.1, 50], [125.4, 64.4], [120.3, 76], [120.7, 82.6], [125, 86.5], [132.3, 85.3],
    [140, 79.9], [147.8, 72.2], [152.1, 65.9],
  ],
  // e
  [
    [164.2, 67.5], [174.3, 62.4], [182.8, 57.8], [187.1, 50.7], [185.5, 45.3],
    [178.2, 44.6], [163.8, 53.1], [158, 57.4], [151.8, 64.8], [147.9, 71.3], [147.1, 77.6],
    [149.8, 83], [159.9, 87.3], [177, 83], [182.4, 78.3], [190.2, 71.8], [194.8, 65.9],
  ],
  // h
  [
    [194.8, 65.9], [212.6, 49.6], [240.9, 29.1], [253.7, 13.9], [256.4, 2], [247.2, 0],
    [238.6, 6.9], [230.1, 16.3], [220.8, 32.1], [211.1, 50.4], [200.2, 84.5],
    [212.2, 70.2], [222.3, 57.4], [234, 49.6], [239, 47.3], [241.8, 50], [240.5, 56.3],
    [234.4, 65.9], [230.8, 79.1], [233.6, 86.1], [241.8, 86.1], [249.5, 80.7], [258, 72.5],
    [263.8, 65.9],
  ],
  // a
  [
    [328.7, 65.9], [324, 72.2], [317.7, 78.7], [308.5, 84.5], [301.1, 86.1], [297.7, 80.7],
    [299.1, 70.9], [304.2, 54.7], [301.9, 58.5], [289.4, 70.6], [276.3, 81.4],
    [265.4, 86.1], [260, 80.3], [260.8, 69.5], [272, 56.3], [286, 47.7], [296.1, 44.6],
    [306.2, 44.6], [307.6, 46.2],
  ],
  // n
  [
    [350.7, 48], [337.6, 85.3], [355.1, 65.5], [365.9, 53.9], [373.6, 49.3], [379.4, 46.9],
    [381, 50], [373.3, 64.4], [368.2, 76], [368.6, 82.6], [372.9, 86.5], [380.2, 85.3],
    [387.9, 79.9], [395.7, 72.2], [400, 65.9],
  ],
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** Rounds off the corners between the points (a Catmull-Rom curve). */
function smooth(points: Pair[], detail = 5): Pair[] {
  const curve: Pair[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const at = (axis: 0 | 1, t: number) =>
      0.5 *
      (2 * p1[axis] +
        (p2[axis] - p0[axis]) * t +
        (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t * t +
        (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t * t * t);
    for (let k = 0; k < detail; k++) curve.push([at(0, k / detail), at(1, k / detail)]);
  }
  curve.push(points[points.length - 1]);
  return curve;
}

/** The finished name as evenly spaced dots, and how wide it is. */
function writeName(): { ink: InkPoint[]; width: number } {
  const letters = LETTERS.map((letter) => smooth(letter));
  const all = letters.flat();
  const right = Math.max(...all.map(([x]) => x));
  const bottom = Math.max(...all.map(([, y]) => y));
  const scale = Math.min((SIGNATURE_WIDTH * 0.9) / right, (SIGNATURE_HEIGHT * 0.8) / bottom);
  const top = (SIGNATURE_HEIGHT - bottom * scale) / 2;

  let length = 0;
  const path: (InkPoint & { at: number })[] = [];
  letters.forEach((letter, l) =>
    letter.forEach(([px, py], i) => {
      const x = px * scale + LEFT;
      const y = py * scale + top;
      const last = path.at(-1);
      if (last) length += Math.hypot(x - last.x, y - last.y);
      path.push({ x, y, at: length, lifted: i === 0 && l > 0 });
    })
  );

  let j = 1;
  const ink = Array.from({ length: DOTS }, (_, i): InkPoint => {
    const at = (i / (DOTS - 1)) * length;
    while (j < path.length - 1 && path[j].at < at) j++;
    const a = path[j - 1];
    const b = path[j];
    const t = clamp((at - a.at) / (b.at - a.at || 1), 0, 1);
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), lifted: b.lifted };
  });
  return { ink, width: right * scale };
}

/** The same number of dots as a noisy line chart that slowly climbs. */
function plotChart(width: number): Pair[] {
  let noise = 0;
  const values = Array.from({ length: CHART_POINTS }, () => {
    noise = noise * 0.55 + (Math.random() - 0.5) * 0.9;
    return noise;
  });
  return Array.from({ length: DOTS }, (_, i): Pair => {
    const across = i / (DOTS - 1);
    const spot = across * (CHART_POINTS - 1);
    const from = Math.floor(spot);
    const value = mix(values[from], values[Math.min(CHART_POINTS - 1, from + 1)], spot - from);
    return [LEFT + across * width, SIGNATURE_HEIGHT * (0.62 - across * 0.24 - value * 0.26)];
  });
}

/** Returns a function that draws the picture for any moment, in seconds. */
export function createSignature() {
  const { ink, width } = writeName();
  const chart = plotChart(width);

  return (ctx: CanvasRenderingContext2D, seconds: number) => {
    ctx.clearRect(0, 0, SIGNATURE_WIDTH, SIGNATURE_HEIGHT);
    if (seconds < 0) return;

    const chartFade = clamp(seconds * 2, 0, 1) * (1 - ease((seconds - 1.7) / 0.7));
    const drawnTo = Math.floor(ease(seconds / 1.4) * (DOTS - 1));

    if (chartFade > 0) {
      ctx.strokeStyle = `rgba(139,147,163,${0.22 * chartFade})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const y = SIGNATURE_HEIGHT * (0.18 + i * 0.16);
        ctx.moveTo(LEFT, y);
        ctx.lineTo(LEFT + width, y);
      }
      ctx.stroke();
    }

    // Each dot travels from its place on the chart to its place in the name, left to right.
    const dots = ink.map(({ x, y, lifted }, i) => {
      const t = ease((seconds - 1.8 - (i / DOTS) * 0.7) / 0.9);
      return {
        x: mix(chart[i][0], x, t),
        y: mix(chart[i][1], y, t),
        // The line between two letters disappears as the name forms.
        joined: !lifted || t < 0.65,
      };
    });
    const trace = (from: number, to: number) => {
      ctx.beginPath();
      for (let i = from + 1; i <= to; i++) {
        if (!dots[i].joined) continue;
        if (i === from + 1 || !dots[i - 1].joined) ctx.moveTo(dots[i - 1].x, dots[i - 1].y);
        ctx.lineTo(dots[i].x, dots[i].y);
      }
      ctx.stroke();
    };

    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    // Two wide, faint lines make the glow. The thin one is the ink.
    for (const [thickness, strength] of [
      [LINE * 5, 0.07],
      [LINE * 2.6, 0.16],
      [LINE, 0.95],
    ]) {
      ctx.lineWidth = thickness;
      ctx.strokeStyle = `rgba(${AMBER},${strength})`;
      trace(0, drawnTo);
    }

    if (chartFade > 0) {
      ctx.fillStyle = `rgba(${PALE},${chartFade})`;
      for (let i = 0; i <= drawnTo; i += DOTS / (CHART_POINTS - 1)) {
        ctx.beginPath();
        ctx.arc(dots[i].x, dots[i].y, LINE * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // A light runs along the name every four seconds.
    if (seconds > SIGNATURE_DONE) {
      const front = Math.floor((((seconds - SIGNATURE_DONE) / 2.6) % 1.5) * DOTS);
      const to = Math.min(front, DOTS - 1);
      for (let layer = 0; layer < 5; layer++) {
        const from = Math.max(0, front - LIGHT_LENGTH + layer * 18);
        if (from >= to) continue;
        ctx.lineWidth = LINE * (0.8 + layer * 0.22);
        ctx.strokeStyle = `rgba(${PALE},${0.12 + layer * 0.1})`;
        trace(from, to);
      }
    }
    ctx.globalCompositeOperation = "source-over";
  };
}
```

**File: `app/components/SignatureName.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";
import {
  createSignature,
  SIGNATURE_DONE,
  SIGNATURE_HEIGHT,
  SIGNATURE_WIDTH,
} from "../lib/signature";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

/** Wait for the particles to finish the headline first. */
const START_DELAY = 1.7;

/** "Snehan" above the headline: a line chart that turns into a signature. */
export default function SignatureName({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<ReturnType<typeof createSignature>>(null);
  const secondsRef = useRef(-START_DELAY);
  const still = useReducedMotionAfterHydration() || paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Drawn a little larger than it is shown, so the thin line stays sharp.
    const ratio = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    canvas.width = SIGNATURE_WIDTH * ratio;
    canvas.height = SIGNATURE_HEIGHT * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const draw = (drawRef.current ??= createSignature());

    // Paused or reduced motion: never stop on a half-written name.
    if (still) {
      secondsRef.current = Math.max(secondsRef.current, SIGNATURE_DONE);
      draw(ctx, secondsRef.current);
      return;
    }

    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (last) secondsRef.current += Math.min(now - last, 100) / 1000;
      last = now;
      draw(ctx, secondsRef.current);
      raf = requestAnimationFrame(tick);
    };
    // Only runs while it is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
    };
  }, [still]);

  return (
    <p className="mb-1.5">
      <span className="sr-only">Snehan</span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="-ml-1.5 block"
        style={{ width: SIGNATURE_WIDTH, height: SIGNATURE_HEIGHT }}
      />
    </p>
  );
}
```

Now make these small edits. Each "Find" text appears exactly once in its file. Change nothing else.

**Edit: `app/components/ParticleFrame.tsx`**

Find:

```tsx
  scene,
  word,
}: {
```

Replace with:

```tsx
  scene,
  word,
  onPausedChange,
}: {
```

Find:

```tsx
  scene: number;
  word: string | null;
}) {
```

Replace with:

```tsx
  scene: number;
  word: string | null;
  /** Lets the signature stop and start with the particles. */
  onPausedChange: (paused: boolean) => void;
}) {
```

Find:

```tsx
    setPaused(!paused);
```

Replace with:

```tsx
    setPaused(!paused);
    onPausedChange(!paused);
```

**Edit: `app/components/Hero.tsx`**

Find:

```tsx
import Link from "next/link";
```

Replace with:

```tsx
import { useState } from "react";
import Link from "next/link";
```

Find:

```tsx
import TechStackTags, { type Skill } from "./TechStackTags";
```

Replace with:

```tsx
import SignatureName from "./SignatureName";
import TechStackTags, { type Skill } from "./TechStackTags";
```

Find:

```tsx
stageRef, scene, word } = useParticleStage();
```

Replace with:

```tsx
stageRef, scene, word } = useParticleStage();
  const [paused, setPaused] = useState(false);
```

Find:

```tsx
            <p className="font-mono text-xl text-accent sm:text-2xl">Snehan</p>
```

Replace with:

```tsx
            <SignatureName paused={paused} />
```

Find:

```tsx
        <ParticleFrame frameRef={frameRef} stageRef={stageRef} scene={scene} word={word} />
```

Replace with:

```tsx
        <ParticleFrame
          frameRef={frameRef}
          stageRef={stageRef}
          scene={scene}
          word={word}
          onPausedChange={setPaused}
        />
```

**Checkpoint:** `npm run lint` and `npm run build` pass. Then run `npm run dev` and check:

1. A line chart draws above the headline, then turns into "Snehan" in handwriting.
2. A light runs along the name every four seconds.
3. Pause stops the particles **and** the signature. Play starts both again.
4. Pausing in the first two seconds shows the finished name, never a half-written one.
5. Going to Projects and back to Home plays it again.
6. At 320px wide, the name fits and the page does not scroll sideways.

**Commit:** `feat(hero): draw the name as a signature`

---

### Step 6: Update the written spec

*Subagent: none, main thread*

In `PORTFOLIO_SPEC.md`, replace the whole **Signature visual** and **Motion** sections with this:

```markdown
### Signature visual: the data science story

- Amber particles on a 2D canvas spell the headline, then play the five steps of a
  data science project in a loop: cleaning, exploring, grouping, training, predicting
- Above the headline, a line chart draws itself and bends into "Snehan" in handwriting
- Data science subjects only, and the particles always stay inside the hero
- Visitors can jump to a step, pause everything, or point at a skill tag to spell it
- With `prefers-reduced-motion` on, one finished picture is shown and nothing moves
- No WebGL, so it works in every browser

### Motion

- Hero: the data science story and the signature (see above)
- Featured project cards: tilt towards the mouse, and their drawings play on hover
  and once on first view
- Elsewhere: subtle fade/slide-in on scroll only
```

In `.claude/agents/design-system-builder.md`, change the hero network-graph description to: "The hero particle story (`app/lib/particles/` and `ParticleFrame.tsx`) and the signature (`app/lib/signature.ts` and `SignatureName.tsx`), described in PORTFOLIO_SPEC.md".

**Commit** (include `DATA_STORY_HERO.md`): `docs: describe the new hero animation in the spec`

---

### Step 7: Test, preview, then go live

*Subagents: qa-debugger, then deploy-engineer*

Test at 360px, 390px, 768px and 1440px wide:

- [ ] No sideways scrolling at any width
- [ ] Tapping a skill tag on a phone spells the word
- [ ] Keyboard: Tab reaches every tag, dot and the pause button, with a visible focus ring
- [ ] Reduced motion on (Chrome DevTools, Rendering tab): nothing moves, the finished signature shows, the pause button is hidden, the dots still work
- [ ] The pause button stops the particles and the signature together
- [ ] Home, then Projects, then Home again: both animations start again with no errors
- [ ] `npm run lint` and `npm run build` pass

Then push the branch:

```bash
git push -u origin data-story-hero
```

If the repo is connected to Vercel, this creates a separate preview link. **Snehan opens that link on his own laptop and phone.**

Merge into `main` only after Snehan says it looks right, because that updates the live site.

## 6. If something goes wrong

| Problem | Likely cause |
|---|---|
| Letters appear in the wrong font | The font name was typed in by hand. `next/font` renames fonts, so the code must read the name from the `<h1>`, as `stage.ts` does. |
| Headline does not appear | It is hidden for about 1.5 seconds, and always comes back within 3.2 seconds. If not, look for an error in the console. |
| The name is missing above the headline | It starts about 1.7 seconds after the page opens. If it never comes, look for an error in the console. |
| The signature keeps moving after Pause | The `onPausedChange` edits in Step 5 are missing from `ParticleFrame.tsx` or `Hero.tsx`. |
| Particles cover the text | The `<canvas>` must come before `SpotlightSection` in `Hero.tsx`. |
| Slow on an old phone | Lower `PHONE_PARTICLES` in `stage.ts` from 1500 to 900. |
| `Cannot find name 'LayoutProps'` from `tsc` | Next.js creates that type during `npm run build`. Run the build instead. |
| You want the old version back | Before merging: `git checkout main`. The live site was never changed. |