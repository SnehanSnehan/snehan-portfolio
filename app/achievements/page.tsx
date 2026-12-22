import Reveal from "../components/Reveal";
import { pageMetadata } from "../lib/site";

export const metadata = pageMetadata({
  title: "Achievements & Hobbies",
  description:
    "Volunteering, certifications and hobbies, including the Oracle Cloud Infrastructure 2025 Certified Data Science Professional and dance choreography.",
  path: "/achievements",
});

// Most recent first. An entry without a description shows its role and dates only.
const VOLUNTEERING = [
  {
    role: "International Student Ambassador, Maynooth University",
    dates: "2025–Present",
  },
  {
    role: "Secretary, Kalarava Cultural Club",
    dates: "2023–2025",
    description:
      "Led the planning and execution of college cultural events, including Kannada Rajyotsava celebrations and dance, music and drama competitions. Coordinated a team of volunteers for logistics, schedules and stage setups, introduced new competition and interactive formats to raise participation, and managed communications, promotions and feedback.",
  },
  {
    role: "Content & Media Volunteer",
    dates: "2023",
    description:
      "Choreographed dance performances and produced YouTube content for college events. Managed photography, videography and social media promotion for club activities, and supported digital campaigns announcing events.",
  },
  {
    role: "Coordinator, Technical & Academic Events",
    dates: "2022",
    description:
      "Organised coding competitions, hackathons and workshops, coordinating participants, judges and technical requirements. Assisted in hosting national-level conferences and IEEE student chapter events, and maintained event documentation, schedules and post-event reports.",
  },
];

const CERTIFICATIONS = [
  {
    name: "Oracle Cloud Infrastructure 2025 Certified Data Science Professional",
    issuer: "Oracle",
    date: "Oct 2025",
  },
  {
    name: "Actuarial Analyst Virtual Job Simulation",
    issuer: "Forage",
    date: "Feb 2026",
  },
  {
    name: "Building REST APIs with Python",
    issuer: "Infosys Springboard",
    date: "Jul 2024",
  },
  {
    name: "Build Web Projects using Django and Python",
    issuer: "Infosys Springboard",
    date: "Jul 2024",
  },
  {
    name: "Artificial Intelligence Foundation",
    issuer: "Infosys Springboard",
    date: "Sep 2023",
  },
];

const HOBBIES = [
  "Dance performer and choreographer (hip hop, western and Bollywood)",
  "Cricket",
  "Tchoukball (national level)",
  "Group travel planning",
  "Building side projects",
];

export default function AchievementsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <h1 className="font-display text-3xl font-semibold">
        Achievements &amp; Hobbies
      </h1>

      <h2 className="mt-12 font-display text-2xl font-semibold">
        Volunteering
      </h2>
      <div className="mt-6 flex flex-col gap-4">
        {VOLUNTEERING.map((item, i) => (
          <Reveal key={item.role} delay={i * 0.1}>
            <div className="rounded-lg border border-border bg-surface p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold">
                  {item.role}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {item.dates}
                </span>
              </div>
              {item.description && (
                <p className="mt-2 text-sm text-muted">{item.description}</p>
              )}
            </div>
          </Reveal>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl font-semibold">
        Certifications
      </h2>
      <Reveal className="mt-6 flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
        {CERTIFICATIONS.map((cert) => (
          <div
            key={cert.name}
            className="flex flex-wrap items-baseline justify-between gap-2 px-6 py-4"
          >
            <div>
              <p className="text-sm text-foreground">{cert.name}</p>
              <p className="mt-0.5 text-xs text-muted">{cert.issuer}</p>
            </div>
            <span className="font-mono text-xs text-accent">{cert.date}</span>
          </div>
        ))}
      </Reveal>

      <h2 className="mt-12 font-display text-2xl font-semibold">Hobbies</h2>
      <Reveal className="mt-6 flex flex-wrap gap-2">
        {HOBBIES.map((hobby) => (
          <span
            key={hobby}
            className="rounded-full border border-border px-3 py-1 font-mono text-xs text-accent"
          >
            {hobby}
          </span>
        ))}
      </Reveal>
    </main>
  );
}
