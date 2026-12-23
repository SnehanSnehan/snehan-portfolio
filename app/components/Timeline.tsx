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
