import type { ReactNode } from "react";

/**
 * A small line drawing of what each skill does, all in one style. These are original
 * drawings, not company logos. `pathLength={1}` lets the CSS draw every line at the same speed.
 */
const line = (d: string) => <path key={d} d={d} pathLength={1} />;
const dot = (x: number, y: number, r = 1.6) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="skill-dot" />;

const ICONS: Record<string, ReactNode> = {
  R: [line("M3 26H29"), line("M4 25C11 25 11 7 16 7S21 25 28 25"), line("M16 11V26")],
  Python: [line("M4 6H28V26H4Z"), line("M9 12L13 16L9 20"), line("M16 21H22")],
  SQL: [line("M4 6H28V26H4Z"), line("M4 12.500H28"), line("M4 19.250H28"), line("M13 6V26"), dot(20.5, 16)],
  "Power BI": [line("M4 5H28V21H4Z"), line("M10 17V13"), line("M16 17V9"), line("M22 17V11.500"), line("M11 27H21"), line("M16 21V27")],
  "Data Cleaning": [line("M4 6H28L19 17V26L13 23V17Z"), dot(11, 9.5, 1.2), dot(16, 11, 1.2), dot(21, 9.5, 1.2)],
  "Data Visualisation": [line("M5 5V27H28"), line("M9 21L14 15L19 18L27 8"), dot(27, 8), dot(14, 15)],
  "Regression & Statistical Modelling": [line("M5 5V27H28"), line("M7 24L27 8"), dot(10, 18.5), dot(14, 21.5), dot(18, 12), dot(23, 14.5)],
  "Model Validation": [line("M5 5H27V27H5Z"), line("M16 5V27"), line("M5 16H27"), line("M8 10.500L10 12.500L13.500 8.500"), line("M19 21.500L21 23.500L24.500 19.500")],
  "Scikit-learn": [line("M5 26C12 24 10 12 27 7"), dot(8, 11), dot(13, 8), dot(9, 17), dot(19, 22), dot(24, 17), dot(25, 24)],
  "Random Forest & XGBoost": [line("M16 9V13L9 17"), line("M16 13L23 17"), line("M9 19L6 24"), line("M9 19L13 24"), line("M23 19L20 24"), line("M23 19L27 24"), dot(16, 7, 2.2), dot(9, 18, 1.8), dot(23, 18, 1.8), dot(6, 25), dot(13, 25), dot(20, 25), dot(27, 25)],
  "SHAP Explainability": [line("M16 4V28"), line("M16 8H27"), line("M16 14H23"), line("M16 20H8"), line("M16 25H12")],
  "Spatial Analysis": [line("M16 5A11 11 0 1 1 15.990 5"), line("M16 10.500A5.500 5.500 0 1 1 15.990 10.500"), dot(16, 16, 1.8), dot(24, 9), dot(9.5, 23)],
  PostgreSQL: [line("M6 8C6 3.500 26 3.500 26 8S6 12.500 6 8"), line("M6 8V24C6 28.500 26 28.500 26 24V8"), line("M6 16C6 20.500 26 20.500 26 16")],
  PostGIS: [line("M16 21C10 14.500 9 12.500 9 10A7 7 0 0 1 23 10C23 12.500 22 14.500 16 21Z"), dot(16, 10, 2), line("M10 21L4 27H28L22 21")],
  QGIS: [line("M16 4L28 10L16 16L4 10Z"), line("M4 16L16 22L28 16"), line("M4 22L16 28L28 22")],
  Streamlit: [line("M4 6H28V26H4Z"), line("M4 11H28"), line("M9 17H23"), line("M9 22H18"), dot(18, 17, 2), dot(12, 22, 2)],
  "Node & MongoDB": [line("M5 5H27V13H5Z"), line("M5 19H27V27H5Z"), line("M16 13V19"), dot(10, 9), dot(10, 23)],
  "Docker & GitLab CI/CD": [line("M4 18H12V26H4Z"), line("M12 18H20V26H12Z"), line("M8 10H16V18H8Z"), line("M22 8H28"), line("M25 5L28 8L25 11")],
  "Next.js & React": [line("M4 6H28V26H4Z"), line("M4 11H28"), line("M13 15L9.500 18.500L13 22"), line("M19 15L22.500 18.500L19 22")],
  Git: [line("M10 9V23"), line("M10 19C10 14 22 18 22 11"), dot(10, 7, 2.4), dot(10, 25, 2.4), dot(22, 9, 2.4)],
  Java: [line("M12 5C6 5 11 16 5 16C11 16 6 27 12 27"), line("M20 5C26 5 21 16 27 16C21 16 26 27 20 27"), dot(16, 16)],
};

export default function SkillIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="skill-icon size-9"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}
