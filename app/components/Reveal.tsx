"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReducedMotionAfterHydration } from "../lib/useReducedMotionAfterHydration";

export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotionAfterHydration();

  // Reduced motion switches the reveal off through props. Returning a different
  // element would remount the children once the preference is known, clearing any
  // form field typed into before the page finished loading.
  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
