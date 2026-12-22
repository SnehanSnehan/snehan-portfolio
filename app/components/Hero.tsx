import Link from "next/link";
import HeroVisual from "./HeroVisual";
import SpotlightSection from "./SpotlightSection";
import Magnetic from "./Magnetic";
import TechStackTags from "./TechStackTags";
import ParticleHeadline from "./ParticleHeadline";
import { GITHUB_URL, LINKEDIN_URL } from "../lib/links";

const TECH_STACK = [
  "Python",
  "R",
  "SQL",
  "PostgreSQL / PostGIS",
  "Scikit-learn",
  "Streamlit",
  "Power BI",
];

export default function Hero() {
  return (
    <SpotlightSection className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-6 py-16 sm:grid-cols-2">
      <div className="flex flex-col items-start gap-6">
        <div>
          <p className="font-mono text-xl text-accent sm:text-2xl">Snehan</p>
          <ParticleHeadline
            text="Data Scientist & Analytics Engineer"
            className="font-display text-4xl font-semibold leading-tight sm:text-5xl"
          />
        </div>

        <p className="max-w-md text-muted">
          MSc Data Science &amp; Analytics. I turn messy, real-world data — job
          postings, survey responses, tourism facilities — into models and
          dashboards people can actually act on.
        </p>

        <TechStackTags items={TECH_STACK} />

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

      <div className="h-64 w-full sm:h-80">
        <HeroVisual />
      </div>
    </SpotlightSection>
  );
}
