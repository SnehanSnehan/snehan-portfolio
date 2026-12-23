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
