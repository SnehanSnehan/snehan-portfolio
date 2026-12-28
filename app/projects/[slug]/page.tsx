import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "../../lib/site";
import { projects } from "../../lib/projects";
import StagedReveal from "../../components/StagedReveal";
import ActionReveal from "../../components/ActionReveal";
import MetricChips from "../../components/MetricChips";
import TrackerArchitectureFlow from "../../components/graphics/TrackerArchitectureFlow";
import KarnatakaMapLazy from "../../components/graphics/KarnatakaMapLazy";
import KarnatakaTourismExplorer from "../../components/graphics/KarnatakaTourismExplorer";
import ChurnSegmentExplorer from "../../components/graphics/ChurnSegmentExplorer";
import DissertationGapExplorer from "../../components/graphics/DissertationGapExplorer";
import NtpfLongWaitExplorer from "../../components/graphics/NtpfLongWaitExplorer";
import NtpfReportScreenshots from "../../components/NtpfReportScreenshots";
import SpatialConfoundingExplorer from "../../components/graphics/SpatialConfoundingExplorer";
import ChurnCatchExplorer from "../../components/graphics/ChurnCatchExplorer";
import DublinCommuteFigures from "../../components/DublinCommuteFigures";
import IronmanExplorerLazy from "../../components/graphics/IronmanExplorerLazy";
import HealthExplorerLazy from "../../components/graphics/HealthExplorerLazy";
import JobsExplorerLazy from "../../components/graphics/JobsExplorerLazy";
import CardPattern from "../../components/patterns";
import DetailBanner, {
  hasDetailBanner,
} from "../../components/banners/DetailBanner";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.metaDescription,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <Link
        href="/projects"
        className="tap-target -my-1 inline-block py-1 text-sm text-muted transition-colors hover:text-foreground"
      >
        ← Back to all projects
      </Link>

      <div className="relative mt-6 overflow-hidden rounded-lg border border-border bg-surface p-6 sm:p-8">
        {hasDetailBanner(project.slug) ? (
          <DetailBanner slug={project.slug} />
        ) : (
          <CardPattern slug={project.slug} />
        )}

        <h1 className="font-display text-3xl font-semibold sm:text-4xl">
          {project.title}
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-4">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-target -my-1 inline-block py-1 text-sm font-medium text-accent hover:opacity-80"
          >
            {project.linkLabel ?? "Source code →"}
          </a>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-accent hover:opacity-80"
            >
              Live demo →
            </a>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-8">
        <StagedReveal direction="left">
          <section>
            <h2 className="font-mono text-xs uppercase tracking-wide text-muted">
              Situation
            </h2>
            <p className="mt-2 text-muted">{project.situation}</p>
          </section>
        </StagedReveal>

        <StagedReveal direction="right">
          <section>
            <h2 className="font-mono text-xs uppercase tracking-wide text-muted">
              Task
            </h2>
            <p className="mt-2 text-muted">{project.task}</p>
          </section>
        </StagedReveal>

        <ActionReveal>
          <h2 className="font-mono text-xs uppercase tracking-wide text-accent">
            Action
          </h2>
          <p className="mt-3 text-base leading-relaxed text-foreground">
            {project.action}
          </p>
        </ActionReveal>

        <StagedReveal direction="left">
          <section>
            <h2 className="font-mono text-xs uppercase tracking-wide text-muted">
              Result
            </h2>
            <p className="mt-2 text-muted">{project.result}</p>
          </section>
        </StagedReveal>

        {project.metrics.length > 0 && (
          <MetricChips metrics={project.metrics} countUp={project.countUp} />
        )}

        {project.dataNote && (
          <p className="font-mono text-xs text-muted">{project.dataNote}</p>
        )}

        {slug === "graduate-job-internship-tracker" && (
          <section aria-labelledby="explore-architecture">
            <h2
              id="explore-architecture"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the architecture
            </h2>
            <div className="mt-4">
              <TrackerArchitectureFlow />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: project README and repo config (nginx.conf, docker-compose.yml)
            </p>
          </section>
        )}

        {slug === "tourism-spatial-analysis" && (
          <section aria-labelledby="explore-tourism">
            <h2
              id="explore-tourism"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <KarnatakaMapLazy />
            </div>
            <div className="mt-10">
              <KarnatakaTourismExplorer />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: project README
            </p>
          </section>
        )}

        {slug === "global-health-indicators-analysis" && (
          <section aria-labelledby="explore-health">
            <h2
              id="explore-health"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <HealthExplorerLazy />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: World Bank indicators (Kaggle), 2019; project R analysis.
            </p>
          </section>
        )}

        {slug === "ai-job-market-intelligence" && (
          <section aria-labelledby="explore-jobs">
            <h2
              id="explore-jobs"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <JobsExplorerLazy />
            </div>
          </section>
        )}

        {slug === "ironman-ireland-2022-analysis" && (
          <section aria-labelledby="explore-ironman">
            <h2
              id="explore-ironman"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <IronmanExplorerLazy />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: Ironman Ireland 2022 results (1,045 finishers), project R analysis.
            </p>
          </section>
        )}

        {slug === "ecommerce-churn-analysis" && (
          <section aria-labelledby="explore-data">
            <h2
              id="explore-data"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <ChurnSegmentExplorer />
            </div>
            <p className="mt-3 text-xs text-muted">
              Segment churn rates are partly circular: the RFM score includes recency, which also
              defines churn.
            </p>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: customer_summary_with_segments.csv (ecommerce-churn-analysis repo)
            </p>
          </section>
        )}

        {slug === "ntpf-waiting-list-dashboard" && (
          <>
            <section aria-labelledby="ntpf-report">
              <h2
                id="ntpf-report"
                className="font-mono text-xs uppercase tracking-wide text-muted"
              >
                The report
              </h2>
              <div className="mt-4">
                <NtpfReportScreenshots />
              </div>
            </section>
            <section aria-labelledby="explore-ntpf">
              <h2
                id="explore-ntpf"
                className="font-mono text-xs uppercase tracking-wide text-muted"
              >
                Explore the data
              </h2>
              <div className="mt-4">
                <NtpfLongWaitExplorer />
              </div>
              <p className="mt-3 font-mono text-xs text-muted">
                Latest snapshot in each month, sum of the four time bands. NTPF open data.
              </p>
            </section>
          </>
        )}

        {slug === "dublin-bus-stops-car-commuting" && (
          <>
            <section aria-labelledby="dublin-maps">
              <h2
                id="dublin-maps"
                className="font-mono text-xs uppercase tracking-wide text-muted"
              >
                The maps
              </h2>
              <div className="mt-4">
                <DublinCommuteFigures />
              </div>
            </section>
            <section aria-labelledby="explore-dublin">
              <h2
                id="explore-dublin"
                className="font-mono text-xs uppercase tracking-wide text-muted"
              >
                Explore the model
              </h2>
              <div className="mt-4">
                <SpatialConfoundingExplorer />
              </div>
              <p className="mt-3 font-mono text-xs text-muted">
                Coefficients from the team&apos;s notebooks. The confidence interval for the spatial
                error model crosses zero.
              </p>
            </section>
          </>
        )}

        {slug === "bank-customer-churn-prediction" && (
          <section aria-labelledby="explore-bank-churn">
            <h2
              id="explore-bank-churn"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the models
            </h2>
            <div className="mt-4">
              <ChurnCatchExplorer />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Test set of 2,000 customers. Counts from the confusion matrices in the notebook.
            </p>
          </section>
        )}

        {slug === "msc-dissertation-student-satisfaction" && (
          <section aria-labelledby="explore-dissertation">
            <h2
              id="explore-dissertation"
              className="font-mono text-xs uppercase tracking-wide text-muted"
            >
              Explore the data
            </h2>
            <div className="mt-4">
              <DissertationGapExplorer />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">
              Source: the MSc dissertation (Section 1, Figures 1 and 3, Section 5.4)
            </p>
          </section>
        )}
      </div>

      <Link
        href="/projects"
        className="tap-target -mb-1 mt-9 inline-block py-1 text-sm text-muted transition-colors hover:text-foreground"
      >
        ← Back to all projects
      </Link>
    </main>
  );
}
