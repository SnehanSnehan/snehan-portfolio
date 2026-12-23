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
