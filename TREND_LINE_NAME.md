# Trend line name: build instructions for the portfolio

**Site:** https://snehan-portfolio-six.vercel.app/
**Repo:** https://github.com/SnehanSnehan/snehan-portfolio
**Written against commit:** `b94cca5` on `main` (28 December 2026)

## 1. Read this first

### For Snehan
1. Save this file in the portfolio folder, next to `PORTFOLIO_SPEC.md`, with the name `TREND_LINE_NAME.md`.
2. Upload the same file to the main portfolio chat.

### For the main portfolio chat
- Your job is to guide Snehan through the two steps in section 4, one step per message.
- For each step, give Snehan a short prompt to paste into Claude Code. **Do not copy the code into that prompt.** Tell Claude Code to read it from the file, for example: *"Read TREND_LINE_NAME.md in this folder. Do Step 1 only, then stop at the checkpoint."*
- Explain each step in plain English. Snehan is a data scientist and newer to React and Next.js.

### For Claude Code
- Follow `CLAUDE.md` as usual: one step, one checkpoint, then wait for Snehan.
- The code in this file is finished and tested. **Copy it exactly. Do not rewrite, shorten or "improve" it.**
- Each "Find" text appears exactly once in its file. If one is missing because the page has changed since commit `b94cca5`, keep the newer content, merge this change into it, and show Snehan what you merged.
- Snehan compared several designs and chose this one, so do not suggest others. It replaces the handwritten signature from `SIGNATURE_AND_PHOTO.md`. Do not bring the signature back from that older file. The photo part of that file still stands.

## 2. What we are building

The handwritten "Snehan" above the Home headline looked informal. It becomes the same name in straight, printed letters, in the headline font.

A noisy line chart draws itself, then settles into one straight trend line. The name rises out of the line, and the line stays under the name. This takes about 3 seconds, plays once, and then everything stays still.

## 3. Rules that must stay true

- **The design is locked.** Keep the font, size, colour, line and timing as they are in the code.
- Change only the name. The particles, headline, text, buttons and project cards stay the same.
- The name is real text, not a picture, so it stays sharp and search engines can read it.
- It plays once. Nothing loops, glows or follows the mouse.
- With reduced motion turned on, the finished name and line show at once and nothing moves.

## 4. Steps

### Step 1: Replace the signature with the trend line name

*Subagent: page-builder*

Start from an up-to-date `main`:

```bash
git checkout main
git pull
git checkout -b trend-line-name
```

**File: `app/components/TrendName.tsx`** (new)

```tsx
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
```

**Add to the end of `app/globals.css`:**

```css
/* The name on Home (TrendName.tsx). These are the finished positions: the chart is hidden,
   the name and its line are showing. With reduced motion on, nothing else happens. */
.trend-chart {
  opacity: 0;
}

/* Animating a number, not the transform itself, makes the browser redraw the line in every
   frame. It stays sharp instead of being stretched like a picture. */
@property --trend-height {
  syntax: "<number>";
  inherits: false;
  initial-value: 1;
}

.trend-settle {
  transform: scaleY(var(--trend-height));
  transform-origin: 0 48px;
}

/* 1.7s wait for the particles, then: draw the chart, flatten it, raise the name. */
@media (prefers-reduced-motion: no-preference) {
  .trend-chart {
    animation:
      trend-show 2.1s 1.7s,
      trend-draw 1.1s 1.7s cubic-bezier(0.45, 0, 0.55, 1) backwards;
  }

  .trend-settle {
    animation: trend-flatten 0.9s 2.9s cubic-bezier(0.45, 0, 0.55, 1) both;
  }

  .trend-dots {
    animation: trend-fade 0.9s 2.9s both;
  }

  .trend-line {
    animation: trend-appear 3.8s step-end;
  }

  .trend-name {
    animation: trend-rise 0.9s 3.55s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  }
}

@keyframes trend-show {
  from,
  to {
    opacity: 1;
  }
}

@keyframes trend-draw {
  from {
    clip-path: inset(-10px 100% -10px -10px);
  }
  to {
    clip-path: inset(-10px -10px -10px -10px);
  }
}

@keyframes trend-flatten {
  to {
    --trend-height: 0.02;
  }
}

@keyframes trend-fade {
  to {
    opacity: 0;
  }
}

@keyframes trend-appear {
  from {
    opacity: 0;
  }
}

@keyframes trend-rise {
  from {
    transform: translateY(105%);
  }
}
```

**File: `app/components/Hero.tsx`** (5 edits)

1. Find:

```tsx
import { useState } from "react";
import Link from "next/link";
```

Replace with:

```tsx
import Link from "next/link";
```

2. Find:

```tsx
import SignatureName from "./SignatureName";
```

Replace with:

```tsx
import TrendName from "./TrendName";
```

3. Find:

```tsx
  const { canvasRef, headlineRef, frameRef, stageRef, scene, word } = useParticleStage();
  const [paused, setPaused] = useState(false);
```

Replace with:

```tsx
  const { canvasRef, headlineRef, frameRef, stageRef, scene, word } = useParticleStage();
```

4. Find:

```tsx
            <SignatureName paused={paused} />
```

Replace with:

```tsx
            <TrendName />
```

5. Find:

```tsx
          word={word}
          onPausedChange={setPaused}
```

Replace with:

```tsx
          word={word}
```

**File: `app/components/ParticleFrame.tsx`** (3 edits)

1. Find:

```tsx
  word,
  onPausedChange,
}: {
```

Replace with:

```tsx
  word,
}: {
```

2. Find:

```tsx
  word: string | null;
  /** Lets the signature stop and start with the particles. */
  onPausedChange: (paused: boolean) => void;
}) {
```

Replace with:

```tsx
  word: string | null;
}) {
```

3. Find:

```tsx
    setPaused(!paused);
    onPausedChange(!paused);
```

Replace with:

```tsx
    setPaused(!paused);
```

**File: `PORTFOLIO_SPEC.md`** (2 edits)

1. Find:

```md
- Above the headline, a line chart draws itself and bends into "Snehan" in handwriting
```

Replace with:

```md
- Above the headline, a noisy line chart settles into a straight trend line and "Snehan" rises out of it in
  printed letters (TrendName.tsx). It plays once and stays still. Design locked
```

2. Find:

```md
- Hero: the data science story and the signature (see above)
```

Replace with:

```md
- Hero: the data science story and the name with its trend line (see above)
```

**Delete these two files.** Nothing uses them any more:

```bash
git rm app/components/SignatureName.tsx app/lib/signature.ts
```

**Checkpoint:** `npm run lint` and `npm run build` pass. Then run `npm run dev` and check the Home page:

1. A line chart draws above the headline, settles into a straight line, and "Snehan" rises out of it.
2. After about 5 seconds the name and its line are completely still.
3. Going to About and back to Home plays it again.
4. The particles, their dots and the pause button work as before.

**Commit:** `feat(hero): show the name in print with a trend line`

---

### Step 2: Test, preview, then go live

*Subagents: qa-debugger, then deploy-engineer*

- [ ] No sideways scrolling at 320px, 390px, 768px and 1440px wide
- [ ] Reduced motion on (Chrome DevTools, Rendering tab): the finished name shows at once
- [ ] Searching the `app` folder for `SignatureName` or `lib/signature` finds nothing
- [ ] No errors in the console
- [ ] `npm run lint` and `npm run build` pass

Then push the branch:

```bash
git push -u origin trend-line-name
```

If the repo is connected to Vercel, this creates a separate preview link. **Snehan opens that link on his own laptop and phone.** If he has an iPhone, check it there too, because this was tested in Chrome only.

Merge into `main` only after Snehan says it looks right, because that updates the live site.

To undo it before merging, run `git checkout main`. The live site was never changed.