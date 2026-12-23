"use client";

import { useState } from "react";
import Link from "next/link";
import SpotlightSection from "./SpotlightSection";
import Magnetic from "./Magnetic";
import ParticleFrame, { useParticleStage } from "./ParticleFrame";
import SignatureName from "./SignatureName";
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
  const [paused, setPaused] = useState(false);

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
            <SignatureName paused={paused} />
            <h1
              ref={headlineRef}
              className="font-display text-4xl font-semibold leading-tight sm:text-5xl"
            >
              Data Scientist &amp; Data Analyst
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

        <ParticleFrame
          frameRef={frameRef}
          stageRef={stageRef}
          scene={scene}
          word={word}
          onPausedChange={setPaused}
        />
      </SpotlightSection>
    </div>
  );
}
