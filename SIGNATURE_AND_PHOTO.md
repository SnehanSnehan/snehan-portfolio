# Signature and photo: build instructions for the portfolio

**Site:** https://snehan-portfolio-six.vercel.app/
**Repo:** https://github.com/SnehanSnehan/snehan-portfolio
**Written against commit:** `8bdcd11` on `main` (23 December 2026)

## 1. Read this first

### For Snehan
1. Save this file in the portfolio folder, next to `PORTFOLIO_SPEC.md`, with the name `SIGNATURE_AND_PHOTO.md`.
2. In the portfolio folder, open `app`, make a new folder called `images`, and put `snehan-portrait.jpg` inside it. Do not rename the photo, and do not send it through WhatsApp first, because that lowers its quality.
3. Upload this file to the main portfolio chat.
4. Do one step at a time, and only move on when its checkpoint passes.

### For the main portfolio chat
- Your job is to guide Snehan through the four steps in section 4, one step per message.
- For each step, give Snehan a short prompt to paste into Claude Code. **Do not copy the code into that prompt.** Tell Claude Code to read it from the file, for example: *"Read SIGNATURE_AND_PHOTO.md in this folder. Do Step 1 only, then stop at the checkpoint."*
- The hero animation from `DATA_STORY_HERO.md` is already live. This file adds what is missing. It replaces the signature step in the newer copy of that file, so do not do both.
- Explain each step in plain English. Snehan is a data scientist and newer to React and Next.js.

### For Claude Code
- Follow `CLAUDE.md` as usual: one step, one checkpoint, then wait for Snehan.
- The code in this file is finished and tested. **Copy it exactly. Do not rewrite, shorten or "improve" it.**
- Each "Find" text appears exactly once in its file. If one is missing because the file has changed since commit `8bdcd11`, keep the newer content, merge this change into it, and show Snehan what you merged.
- Snehan has seen previews of both parts and approved them. Step 3 updates the spec, so do not stop to ask about that.

## 2. What we are building

**Signature (Home).** Above the headline, a small line chart draws itself, then bends into "Snehan" in handwriting. After that a light runs along the name every four seconds. The pause button stops it together with the particles. It is about 45px taller than the small "Snehan" it replaces.

**Photo (About).** Amber data points form Snehan's face, then each point opens into its piece of the photo. It takes about two seconds and plays once each time the page opens. The opening line sits beside the photo on larger screens and below it on phones. The three small labels move under the opening line. No wording changes.

## 3. Rules that must stay true

- The photo appears on the About page only. Do not add it to Home, Contact, the header or the link preview image.
- **Do not reduce the photo's quality.** Keep `snehan-portrait.jpg` exactly as supplied (880 x 1100 pixels, about 330 KB). Do not compress, resize or convert it. Next.js already sends each device a smaller, fast version.
- Keep `quality={95}` and `sizes="480px"` in `Portrait.tsx`, and `qualities: [75, 95]` in `next.config.ts`. Without them the face gets softer. The `sizes` value is larger than the photo looks on purpose.
- Do not edit or filter the face.
- Home and About stay free of any other new animation.
- With reduced motion turned on, nothing moves: visitors see the finished signature and the finished photo.

## 4. Steps

### Step 1: New branch and the signature

*Subagent: design-system-builder*

Start from an up-to-date `main`:

```bash
git checkout main
git pull
git checkout -b signature-and-photo
```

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

**Checkpoint:** `npm run lint` and `npm run build` pass. Then run `npm run dev` and check the Home page:

1. A line chart draws above the headline, then turns into "Snehan" in handwriting.
2. Pause stops the particles **and** the signature. Play starts both again.
3. Going to Projects and back to Home plays it again.

**Commit:** `feat(hero): draw the name as a signature`

---

### Step 2: Add the photo to the About page

*Subagent: page-builder*

First check that `app/images/snehan-portrait.jpg` exists. If it does not, stop and ask Snehan to put it there.

**File: `app/components/Portrait.tsx`**

```tsx
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import photo from "../images/snehan-portrait.jpg";
import TiltCard from "./TiltCard";

const COLUMNS = 40;
const ROWS = 50;
/** Seconds for the change to travel from the top left to the bottom right. */
const SWEEP = 0.9;
const DOT_TIME = 0.35;
const PHOTO_START = 0.8;
const PHOTO_TIME = 0.4;
const TOTAL = SWEEP + PHOTO_START + PHOTO_TIME;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Snehan's photo on the About page. It first shows as a grid of amber data points
 * (bigger where the photo is brighter), then each point opens into its piece of the photo.
 * The photo itself fades in through CSS (.portrait-photo), so it also shows without this effect.
 */
export default function Portrait() {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let cancelled = false;
    const opened = performance.now();

    image.decode().then(
      () => {
        // On a slow connection the photo is already fading in, so leave it alone.
        if (cancelled || performance.now() - opened > 600) return;
        const frame = createReveal(image, canvas);
        if (!frame) return;
        const start = performance.now();
        const tick = (now: number) => {
          const seconds = (now - start) / 1000;
          frame(seconds);
          // Stays up until the photo behind it has fully faded in, then clears.
          if (seconds < TOTAL + 1) raf = requestAnimationFrame(tick);
          else canvas.width = 0;
        };
        raf = requestAnimationFrame(tick);
      },
      () => {}
    );

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <TiltCard>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[7px] bg-surface">
        <Image
          ref={imageRef}
          src={photo}
          alt="Snehan, smiling, in a dark suit and tie in front of an old stone building"
          // About twice its real size on purpose: the browser gets extra pixels, so it stays sharp.
          sizes="480px"
          quality={95}
          preload
          className="portrait-photo h-full w-full object-cover"
        />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
    </TiltCard>
  );
}

/** Returns a function that draws the effect for any moment, in seconds. */
function createReveal(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const small = document.createElement("canvas").getContext("2d");
  if (!ctx || !small) return null;

  // The photo at one pixel per data point gives the brightness of each point.
  small.canvas.width = COLUMNS;
  small.canvas.height = ROWS;
  small.drawImage(image, 0, 0, COLUMNS, ROWS);
  const pixels = small.getImageData(0, 0, COLUMNS, ROWS).data;

  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = (canvas.width = Math.round(canvas.clientWidth * ratio));
  const height = (canvas.height = Math.round(canvas.clientHeight * ratio));
  ctx.imageSmoothingQuality = "high";
  const cellW = width / COLUMNS;
  const cellH = height / ROWS;
  const pieceW = image.naturalWidth / COLUMNS;
  const pieceH = image.naturalHeight / ROWS;

  return (seconds: number) => {
    if (seconds >= TOTAL) {
      ctx.drawImage(image, 0, 0, width, height);
      return;
    }
    ctx.fillStyle = "#1a2230"; // --surface
    ctx.fillRect(0, 0, width, height);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLUMNS; col++) {
        const t = seconds - ((col / COLUMNS + row / ROWS) / 2) * SWEEP;
        if (t <= 0) continue;
        const i = (row * COLUMNS + col) * 4;
        const grey = (pixels[i] * 0.3 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.11) / 255;
        const light = clamp((grey - 0.16) / 0.56); // more contrast, so the face reads clearly
        const x = (col + 0.5) * cellW;
        const y = (row + 0.5) * cellH;

        const open = ease(clamp((t - PHOTO_START) / PHOTO_TIME));
        if (open < 1) {
          ctx.fillStyle = light > 0.7 ? "#ffe2aa" : "#e8a33d"; // paler where the photo is bright
          ctx.beginPath();
          ctx.arc(x, y, ease(clamp(t / DOT_TIME)) * cellW * (0.08 + light * 0.46), 0, Math.PI * 2);
          ctx.fill();
        }
        if (open > 0) {
          // One extra pixel hides the seams between finished pieces.
          const w = cellW * open + (open === 1 ? 1 : 0);
          const h = cellH * open + (open === 1 ? 1 : 0);
          ctx.drawImage(
            image,
            col * pieceW + (pieceW * (1 - open)) / 2,
            row * pieceH + (pieceH * (1 - open)) / 2,
            pieceW * open,
            pieceH * open,
            x - (cellW * open) / 2,
            y - (cellH * open) / 2,
            w,
            h
          );
        }
      }
    }
  };
}
```

**Edit: `app/about/page.tsx`**

Find:

```tsx
import Reveal from "../components/Reveal";
```

Replace with:

```tsx
import Portrait from "../components/Portrait";
import Reveal from "../components/Reveal";
```

Find:

```tsx
      <Reveal className="mt-8 flex flex-col gap-4 leading-8 text-muted">
        <ul className="flex flex-wrap gap-2">
          {EYEBROW.map((item) => (
            <li key={item} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-accent">
              {item}
            </li>
          ))}
        </ul>

        <p className="my-2 font-display text-xl leading-snug text-foreground sm:text-2xl">
          I like problems where the data is messy before it&apos;s useful, and I check my own numbers before anyone else
          has to.
        </p>
```

Replace with:

```tsx
      <div className="mt-8 flex flex-col gap-8 sm:flex-row-reverse sm:items-center sm:gap-10">
        <div className="w-52 shrink-0 sm:w-60">
          <Portrait />
        </div>
        <Reveal className="flex flex-1 flex-col gap-6">
          <p className="font-display text-xl leading-snug text-foreground sm:text-2xl">
            I like problems where the data is messy before it&apos;s useful, and I check my own numbers before anyone
            else has to.
          </p>
          <ul className="flex flex-wrap gap-2">
            {EYEBROW.map((item) => (
              <li key={item} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-accent">
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal className="mt-10 flex flex-col gap-4 leading-8 text-muted">
```

**Edit: `app/globals.css`**

Find:

```css
/* Moving parts of the card drawings. They only move inside a card that is playing. */
```

Replace with:

```css
/* The About photo. Portrait.tsx draws the data points on top until this has faded in. */
@media (prefers-reduced-motion: no-preference) {
  .portrait-photo {
    animation: portrait-in 0.4s 2.5s backwards;
  }
}

@keyframes portrait-in {
  from {
    opacity: 0;
  }
}

/* Moving parts of the card drawings. They only move inside a card that is playing. */
```

**Edit: `next.config.ts`**

Find:

```ts
  /* config options here */
```

Replace with:

```ts
  images: {
    // 75 is the default. 95 is for the portrait, so the face stays sharp.
    qualities: [75, 95],
  },
```

**Checkpoint:** `npm run lint` and `npm run build` pass. Restart `npm run dev`, because `next.config.ts` changed, then check the About page:

1. Amber points appear, form the face, and open into the photo.
2. The finished photo looks sharp, including the eyes and the dots on the tie.
3. Moving the mouse over the photo tilts it slightly.
4. On a phone width, the photo is above the opening line and nothing scrolls sideways.

**Commit:** `feat(about): add the portrait`

---

### Step 3: Update the written spec

*Subagent: design-system-builder*

In `PORTFOLIO_SPEC.md`:

1. Under **Signature visual**, add this line to the list: `- Above the headline, a line chart draws itself and bends into "Snehan" in handwriting (app/lib/signature.ts and SignatureName.tsx). The pause button stops it too`
2. Under **Motion**, add: `- About photo: data points form the portrait once when the page opens (Portrait.tsx)`
3. Under **About (`/about`)**, add: `- Portrait beside the opening line. About page only. Never compress app/images/snehan-portrait.jpg, and keep quality 95 in Portrait.tsx`

**Commit:** `docs: describe the signature and the portrait`

---

### Step 4: Test, preview, then go live

*Subagents: qa-debugger, then deploy-engineer*

Test Home and About at 360px, 390px, 768px and 1440px wide:

- [ ] No sideways scrolling at any width
- [ ] Reduced motion on (Chrome DevTools, Rendering tab): the finished signature and the finished photo show, and nothing moves
- [ ] Home, About, then Home again: the animations play again with no errors in the console
- [ ] The photo appears on About only
- [ ] `npm run lint` and `npm run build` pass

Then push the branch:

```bash
git push -u origin signature-and-photo
```

If the repo is connected to Vercel, this creates a separate preview link. **Snehan opens that link on his own laptop and phone.**

Merge into `main` only after Snehan says it looks right, because that updates the live site.

## 5. If something goes wrong

| Problem | Likely cause |
|---|---|
| The build cannot find `../images/snehan-portrait.jpg` | The photo is not in `app/images`, or its name is different. |
| The photo looks soft | Something changed the photo file, or `quality={95}`, `sizes` or `qualities` was removed. |
| Error about `quality` not being configured | The `next.config.ts` edit is missing, or the dev server was not restarted. |
| The photo appears without the data points | Normal on a slow connection or with reduced motion on. |
| The signature keeps moving after Pause | An `onPausedChange` edit is missing from `ParticleFrame.tsx` or `Hero.tsx`. |
| You want the old version back | Before merging: `git checkout main`. The live site was never changed. |