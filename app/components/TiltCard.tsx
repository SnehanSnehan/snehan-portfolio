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
