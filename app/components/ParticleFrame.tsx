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
  onPausedChange,
}: {
  frameRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<StageHandle | null>;
  scene: number;
  word: string | null;
  /** Lets the signature stop and start with the particles. */
  onPausedChange: (paused: boolean) => void;
}) {
  const reducedMotion = useReducedMotionAfterHydration();
  const [paused, setPaused] = useState(false);
  const caption = word ?? SCENES[scene].label;

  function togglePause() {
    if (paused) stageRef.current?.resume();
    else stageRef.current?.pause();
    setPaused(!paused);
    onPausedChange(!paused);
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
      className="grid h-11 w-7 cursor-pointer place-items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  );
}
