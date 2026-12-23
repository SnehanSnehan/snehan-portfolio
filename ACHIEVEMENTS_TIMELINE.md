# Achievements timeline: build instructions for the portfolio

**Site:** https://snehan-portfolio-six.vercel.app/
**Repo:** https://github.com/SnehanSnehan/snehan-portfolio
**Written against commit:** `1b4b67e` on `main` (23 December 2026)

## 1. Read this first

### For Snehan
1. Save this file in the portfolio folder, next to `PORTFOLIO_SPEC.md`, with the name `ACHIEVEMENTS_TIMELINE.md`.
2. Upload the same file to the main portfolio chat.
3. If you are in the middle of `SIGNATURE_AND_PHOTO.md`, finish that first. The two files change different pages, so they do not clash.

### For the main portfolio chat
- Your job is to guide Snehan through the two steps in section 4, one step per message.
- For each step, give Snehan a short prompt to paste into Claude Code. **Do not copy the code into that prompt.** Tell Claude Code to read it from the file, for example: *"Read ACHIEVEMENTS_TIMELINE.md in this folder. Do Step 1 only, then stop at the checkpoint."*
- Explain each step in plain English. Snehan is a data scientist and newer to React and Next.js.

### For Claude Code
- Follow `CLAUDE.md` as usual: one step, one checkpoint, then wait for Snehan.
- The code in this file is finished and tested. **Copy it exactly. Do not rewrite, shorten or "improve" it.**
- Each "Find" text appears exactly once in its file. If one is missing because the page has changed since commit `1b4b67e`, keep the newer content, merge this change into it, and show Snehan what you merged.
- Snehan has seen this design and approved it, so do not suggest other layouts.

## 2. What we are building

On the Achievements & Hobbies page, the four Volunteering boxes become one vertical timeline. An amber line draws itself down as the page scrolls. Each dot fills with amber when the reader reaches it.

## 3. Rules that must stay true

- **The design is locked.** Keep the line, dots, spacing, colours and order as they are in the code.
- All wording and dates stay exactly the same, with the newest entry first.
- Certifications and Hobbies do not change.
- The line only moves when the page scrolls. It never loops and never follows the mouse.
- With reduced motion turned on, the full line, all dots and all text show at once.
- To add an entry later, add it to the top of the `VOLUNTEERING` list in `app/achievements/page.tsx`. The timeline grows by itself.

## 4. Steps

### Step 1: Add the timeline

*Subagent: page-builder*

Start from an up-to-date `main`:

```bash
git checkout main
git pull
git checkout -b achievements-timeline
```

**File: `app/components/Timeline.tsx`** (new)

```tsx
"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

type Entry = { role: string; dates: string; description?: string };

/**
 * A vertical timeline. The amber line draws itself down as the page scrolls,
 * and each dot fills when the reader reaches it.
 */
export default function Timeline({ entries }: { entries: Entry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const shouldReduceMotion = useReducedMotionAfterHydration();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <ol ref={ref} className="relative mt-8 flex flex-col gap-10 pl-9">
      <span aria-hidden="true" className="absolute bottom-0 left-[7px] top-2 w-0.5 rounded bg-border" />
      <motion.span
        aria-hidden="true"
        className="absolute bottom-0 left-[7px] top-2 w-0.5 origin-top rounded bg-accent"
        style={{ scaleY: shouldReduceMotion ? 1 : drawn }}
      />
      {entries.map((entry) => (
        <li key={entry.role} className="relative">
          <motion.span
            aria-hidden="true"
            className={`absolute -left-9 top-1.5 size-4 rounded-full border-2 border-accent ${
              shouldReduceMotion ? "bg-accent" : "bg-background"
            }`}
            whileInView={shouldReduceMotion ? undefined : { backgroundColor: "#e8a33d" }}
            viewport={{ once: true, margin: "0px 0px -28% 0px" }}
            transition={{ duration: 0.35 }}
          />
          <p className="font-mono text-xs text-accent">{entry.dates}</p>
          <h3 className="mt-1 font-display text-lg font-semibold">{entry.role}</h3>
          {entry.description && <p className="mt-2 text-sm leading-relaxed text-muted">{entry.description}</p>}
        </li>
      ))}
    </ol>
  );
}
```

**Edit: `app/achievements/page.tsx`**

Find:

```tsx
import Reveal from "../components/Reveal";
```

Replace with:

```tsx
import Reveal from "../components/Reveal";
import Timeline from "../components/Timeline";
```

Find:

```tsx
      <div className="mt-6 flex flex-col gap-4">
        {VOLUNTEERING.map((item, i) => (
          <Reveal key={item.role} delay={i * 0.1}>
            <div className="rounded-lg border border-border bg-surface p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold">
                  {item.role}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {item.dates}
                </span>
              </div>
              {item.description && (
                <p className="mt-2 text-sm text-muted">{item.description}</p>
              )}
            </div>
          </Reveal>
        ))}
      </div>
```

Replace with:

```tsx
      <Timeline entries={VOLUNTEERING} />
```

In `PORTFOLIO_SPEC.md`, under **Motion**, add this line: `- Achievements page: volunteering is a vertical timeline whose amber line draws as the page scrolls (Timeline.tsx). Design locked`

**Checkpoint:** `npm run lint` and `npm run build` pass. Then run `npm run dev` and check the Achievements page:

1. Volunteering shows as a timeline with four entries, and the wording has not changed.
2. Scrolling down draws the amber line and fills the dots.
3. Scrolling back up shortens the line, and the dots stay filled.
4. Certifications and Hobbies look the same as before.

**Commit:** `feat(achievements): show volunteering as a timeline`

---

### Step 2: Test, preview, then go live

*Subagents: qa-debugger, then deploy-engineer*

- [ ] No sideways scrolling at 360px, 390px, 768px and 1440px wide
- [ ] Reduced motion on (Chrome DevTools, Rendering tab): everything shows at once and nothing moves
- [ ] No errors in the console
- [ ] `npm run lint` and `npm run build` pass

Then push the branch:

```bash
git push -u origin achievements-timeline
```

If the repo is connected to Vercel, this creates a separate preview link. **Snehan opens that link on his own laptop and phone.**

Merge into `main` only after Snehan says it looks right, because that updates the live site.

To undo it before merging, run `git checkout main`. The live site was never changed.