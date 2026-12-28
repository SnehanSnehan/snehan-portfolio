/**
 * Where each skill was used. Every line repeats something the project page already says,
 * so a skill never claims more than its project shows.
 */
export type Use = { slug: string; how: string };
export type SkillEntry = { name: string; uses: Use[] };

const DISSERTATION = "msc-dissertation-student-satisfaction";
const HOSPITAL = "ntpf-waiting-list-dashboard";
const BUS = "dublin-bus-stops-car-commuting";
const TRACKER = "graduate-job-internship-tracker";
const CHURN = "ecommerce-churn-analysis";
const BANK = "bank-customer-churn-prediction";
const JOBS = "ai-job-market-intelligence";
const TOURISM = "tourism-spatial-analysis";
const HEALTH = "global-health-indicators-analysis";
const IRONMAN = "ironman-ireland-2022-analysis";

/** Short names, in the order they are listed. */
export const SHORT_NAMES: Record<string, string> = {
  [DISSERTATION]: "MSc dissertation",
  [CHURN]: "E-commerce churn",
  [BANK]: "Bank churn",
  [HEALTH]: "Global health",
  [IRONMAN]: "Ironman 2022",
  [HOSPITAL]: "Hospital dashboard",
  [JOBS]: "Job market",
  [BUS]: "Dublin bus stops",
  [TOURISM]: "Tourism maps",
  [TRACKER]: "Job tracker",
};

export const SKILL_GROUPS: { category: string; skills: SkillEntry[] }[] = [
  {
    category: "Data & Analysis",
    skills: [
      {
        name: "R",
        uses: [
          { slug: DISSERTATION, how: "Cleaned and matched two survey years, then modelled satisfaction" },
          { slug: CHURN, how: "Split 93,358 customers into 5 groups by buying behaviour" },
          { slug: HEALTH, how: "Compared health spending with life expectancy across countries" },
          { slug: IRONMAN, how: "Compared 1,045 athletes by age group, gender and race stage" },
        ],
      },
      {
        name: "Python",
        uses: [
          { slug: BANK, how: "Trained and compared three churn models with scikit-learn and XGBoost" },
          { slug: JOBS, how: "Built the pipeline that cleans 12,217 job postings" },
          { slug: BUS, how: "Team project: we fitted the regressions with geopandas, spreg and statsmodels" },
        ],
      },
      { name: "SQL", uses: [{ slug: TOURISM, how: "Wrote spatial queries, views and indexes over 8,044 places" }] },
      { name: "Power BI", uses: [{ slug: HOSPITAL, how: "Built the dashboard, star schema and DAX measures" }] },
      {
        name: "Data Cleaning",
        uses: [
          { slug: DISSERTATION, how: "Made the 2019 and 2023 surveys comparable" },
          { slug: HEALTH, how: "Handled missing values in two decades of country data" },
          { slug: IRONMAN, how: "Turned race times into numbers that can be compared" },
          { slug: HOSPITAL, how: "Combined yearly files and fixed numbers stored as text" },
          { slug: JOBS, how: "Cleaned real job postings and pulled out the skills" },
        ],
      },
      {
        name: "Data Visualisation",
        uses: [
          { slug: HEALTH, how: "Charts of spending, life expectancy and mortality in ggplot2" },
          { slug: IRONMAN, how: "Charts of each race stage in ggplot2" },
          { slug: HOSPITAL, how: "Dashboard pages designed from a mockup first" },
          { slug: JOBS, how: "Interactive dashboard of in-demand skills" },
          { slug: TOURISM, how: "Maps of facilities by district in QGIS" },
        ],
      },
    ],
  },
  {
    category: "Statistics & ML",
    skills: [
      {
        name: "Regression & Statistical Modelling",
        uses: [
          { slug: DISSERTATION, how: "Logistic and ordinal regression with a three-way interaction" },
          { slug: CHURN, how: "Logistic regression on order history" },
          { slug: BUS, how: "Team project: we chose the controls from a causal diagram" },
        ],
      },
      {
        name: "Model Validation",
        uses: [
          { slug: DISSERTATION, how: "Hosmer-Lemeshow test, ROC/AUC and a second model type" },
          { slug: CHURN, how: "Compared with a baseline and reported there was no useful signal" },
          { slug: BANK, how: "Compared three models against a do-nothing baseline using precision and recall" },
          { slug: BUS, how: "Team project: we checked collinearity and used robust standard errors" },
        ],
      },
      {
        name: "Scikit-learn",
        uses: [{ slug: BANK, how: "Scaled the features, split the data and trained logistic regression and a Random Forest" }],
      },
      {
        name: "Random Forest & XGBoost",
        uses: [{ slug: BANK, how: "Caught 185 (Random Forest) and 204 (XGBoost) of the 407 customers who left" }],
      },
      {
        name: "SHAP Explainability",
        uses: [{ slug: BANK, how: "Explained the Random Forest's predictions for 500 test customers" }],
      },
    ],
  },
  {
    category: "Spatial & Databases",
    skills: [
      {
        name: "Spatial Analysis",
        uses: [
          { slug: BUS, how: "Team project: we tested for spatial patterns the first model missed" },
          { slug: TOURISM, how: "Nearest-neighbour distances and 2 km buffers" },
        ],
      },
      { name: "PostgreSQL", uses: [{ slug: TOURISM, how: "Stored attractions, hotels and restaurants for 30 districts" }] },
      { name: "PostGIS", uses: [{ slug: TOURISM, how: "ST_Intersects, ST_DWithin and ST_Distance queries" }] },
      { name: "QGIS", uses: [{ slug: TOURISM, how: "Maps showing where facilities cluster" }] },
    ],
  },
  {
    category: "Engineering",
    skills: [
      { name: "Streamlit", uses: [{ slug: JOBS, how: "Dashboard that compares your skills with a chosen role" }] },
      { name: "Node & MongoDB", uses: [{ slug: TRACKER, how: "Built the Express server, login and API routes" }] },
      { name: "Next.js & React", uses: [] },
      { name: "Git", uses: [{ slug: TRACKER, how: "Coordinated the team's GitLab branching strategy and repository setup" }] },
      { name: "Java", uses: [] },
    ],
  },
];
