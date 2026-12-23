import Link from "next/link";
import type { ReactNode } from "react";
import Portrait from "../components/Portrait";
import Reveal from "../components/Reveal";
import { pageMetadata } from "../lib/site";

export const metadata = pageMetadata({
  title: "About",
  description:
    "MSc Data Science & Analytics graduate of Maynooth University, based in Dublin and open to graduate data roles. Python, R, SQL and PostGIS.",
  path: "/about",
});

const EYEBROW = [
  "Open to graduate data roles",
  "Dublin, Ireland",
  "MSc Data Science & Analytics, Maynooth (2:1)",
];

const SKILLS = [
  {
    category: "Data & Analysis",
    items: ["Python", "R", "SQL", "Data Cleaning", "Data Visualisation", "Power BI"],
  },
  {
    category: "Statistics & ML",
    items: [
      "Regression & Statistical Modelling",
      "Scikit-learn",
      "Random Forest & XGBoost",
      "SHAP Explainability",
      "Model Validation",
    ],
  },
  {
    category: "Spatial & Databases",
    items: ["PostgreSQL", "PostGIS", "QGIS", "Spatial Analysis"],
  },
  {
    category: "Engineering",
    items: ["Streamlit", "Next.js & React", "Node & MongoDB", "Docker & GitLab CI/CD", "Git", "Java"],
  },
];

// A link inside a sentence, with a 44px tap target: the padding does not move the
// text, and `relative` keeps the neighbouring lines from taking the tap. The
// paragraphs use 32px line spacing so one link's target never reaches the words
// of a link on the line above.
function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="relative py-3 text-foreground underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
    >
      {children}
    </Link>
  );
}

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <h1 className="font-display text-3xl font-semibold">About</h1>

      <div className="mt-8 flex flex-col gap-8 sm:flex-row-reverse sm:items-center sm:gap-10">
        <div className="w-52 shrink-0 sm:w-60">
          <Portrait />
        </div>
        <Reveal className="flex flex-1 flex-col gap-6">
          <p className="font-display text-xl leading-snug text-foreground sm:text-2xl">
            I like problems where the data is messy before it&apos;s useful, and I check my own numbers before anyone
            else has to.
          </p>
          <ul className="flex flex-wrap gap-2">
            {EYEBROW.map((item) => (
              <li key={item} className="rounded-full border border-border px-3 py-1 font-mono text-xs text-accent">
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal className="mt-10 flex flex-col gap-4 leading-8 text-muted">

        <p>
          I&apos;m an MSc Data Science &amp; Analytics graduate of Maynooth University, originally from Bangalore and now
          based in Dublin. For my <TextLink href="/projects/msc-dissertation-student-satisfaction">dissertation</TextLink>{" "}
          I analysed 12,933 StudentSurvey.ie responses from 2019 and 2023. A 5.1-point gap in satisfaction between Irish
          and international Masters students in 2019 had closed by 2023, while international students rose from 36% to
          52% of respondents.
        </p>

        <p>
          I audit my own work. When I re-checked my{" "}
          <TextLink href="/projects/ai-job-market-intelligence">job-market analysis</TextLink> of 12,217 postings, I
          found I was counting skill rows instead of postings and matching &apos;nosql&apos; as SQL. I rewrote it and
          published the corrected figures: SQL appears in 45.8% of postings. In my{" "}
          <TextLink href="/projects/ecommerce-churn-analysis">customer-churn analysis</TextLink> I say plainly that the
          model barely beats a do-nothing baseline.
        </p>

        <p>
          Before the MSc I did a BEng in Computer Science &amp; Engineering and several internships, including building a
          film recommender in Python at SuprMentr. At Maynooth I was backend lead of a three-person team that built a
          full-stack <TextLink href="/projects/graduate-job-internship-tracker">job-application tracker</TextLink>. For
          analysis I use Python, R and SQL, with{" "}
          <TextLink href="/projects/tourism-spatial-analysis">PostgreSQL/PostGIS</TextLink> for spatial work.
        </p>

        <p>
          Outside data, I perform and choreograph dance in hip hop, western and Bollywood styles with a dance school in
          Ireland, which is where most of my patience for repetition and detail comes from. I&apos;m also an
          International Student Ambassador at Maynooth, and I work part-time as a customer service advisor at Dublin
          Express.
        </p>

        <p className="text-foreground">
          I&apos;m looking for graduate Data Analyst, Data Scientist, Data Engineer and ML Engineer roles in Dublin,
          Cork, Limerick, or remote/hybrid, so please <TextLink href="/contact">get in touch</TextLink>.
        </p>
      </Reveal>

      <h2 className="mt-14 font-display text-2xl font-semibold">Skills</h2>
      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        {SKILLS.map((group, i) => (
          <Reveal key={group.category} delay={(i % 2) * 0.1}>
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted">
              {group.category}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </main>
  );
}
