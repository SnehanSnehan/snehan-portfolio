import Image from "next/image";

// The two pages of the Power BI report, copied from docs/screenshots in the
// ntpf-waiting-list-dashboard repo. width and height are the files' own pixel
// size, so the browser reserves the right space before they load (no layout
// shift); next/image loads them lazily by default.
const SHOTS = [
  {
    src: "/projects/ntpf-waiting-list-dashboard/overview.jpg",
    label: "Power BI report, page 1",
    alt:
      "Power BI report, overview page. Four KPI cards: 116,162 people waiting; 8.7% waiting over 18 months, up 0.7 points on last year; +10.8% against the same month a year earlier; and Neurosurgery as the longest-wait specialty at 33.9%. Below them, people waiting month by month from January 2024 to November 2026, a bar chart of the share of each specialty's list waiting over 18 months led by Neurosurgery and Gastro-Intestinal Surgery, time waited for the largest hospital lists led by Galway University Hospitals, a written summary with the recommendation, and a filter panel for year, age group, specialty, hospital and time waited.",
  },
  {
    src: "/projects/ntpf-waiting-list-dashboard/specialty-and-hospital.jpg",
    label: "Power BI report, page 2",
    alt:
      "Power BI report, specialty and hospital page. A matrix of people waiting by specialty and time waited, with the 18 Months + column shaded and General Surgery the largest list at 17,921; hospitals ranked by people waiting, led by Galway University Hospitals at 14,171; people waiting by month across all specialties; and a table of the specialties that moved most since last month.",
  },
];

export default function NtpfReportScreenshots() {
  return (
    <div className="flex flex-col gap-6">
      {SHOTS.map((shot) => (
        <figure key={shot.src}>
          <Image
            src={shot.src}
            alt={shot.alt}
            width={1456}
            height={821}
            sizes="(min-width: 768px) 720px, calc(100vw - 48px)"
            className="h-auto w-full rounded-md border border-border"
          />
          <figcaption className="mt-2 font-mono text-xs text-muted">{shot.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
