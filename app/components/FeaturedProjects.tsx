import { featuredSlugs, projects } from "../lib/projects";
import ProjectCard from "./ProjectCard";
import StagedReveal from "./StagedReveal";
import TiltCard from "./TiltCard";

// Chosen by name in featuredSlugs (see PROJECT_DATA_UPDATE.md "Featured order").
// A misspelt slug fails the build instead of silently showing fewer cards.
const featuredProjects = featuredSlugs.map((slug) => {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown featured project: ${slug}`);
  return project;
});

export default function FeaturedProjects() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-16">
      <StagedReveal>
        <h2 className="font-display text-2xl font-semibold">
          Featured projects
        </h2>
      </StagedReveal>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featuredProjects.map((project, i) => (
          <StagedReveal
            key={project.slug}
            delay={i * 0.12}
            direction={i % 2 === 0 ? "left" : "right"}
          >
            <TiltCard>
              <ProjectCard project={project} />
            </TiltCard>
          </StagedReveal>
        ))}
      </div>
    </section>
  );
}
