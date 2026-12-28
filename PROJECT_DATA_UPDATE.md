# Project Data Update — replaces Section 5 of PORTFOLIO_SPEC.md

This document supersedes the original 3-project list in PORTFOLIO_SPEC.md Section 5.
The site now has **10 real projects**, all with confirmed GitHub links. The
"Explainable AI for Precision Agriculture" project from the original spec has been
**dropped** — no real repo exists for it, and it must not appear on the live site.

---

## Featured order (Home page — 3 cards, in this order, strongest/top-left first)

Chosen by name: the `featuredSlugs` list in `app/lib/projects.ts`.

1. MSc Dissertation: Student Satisfaction in Irish Higher Education
2. Irish Hospital Waiting List Dashboard (Power BI)
3. Graduate Job & Internship Tracker

The AI job market project is no longer featured but stays on `/projects`, and the
About page still links to it.

## Full list (`/projects` page — all 10, in this order)

1. MSc Dissertation: Student Satisfaction in Irish Higher Education
2. Irish Hospital Waiting List Dashboard (Power BI)
3. Bus Stops and Car Commuting in Dublin: Spatial Regression
4. Bank Customer Churn Prediction
5. Graduate Job & Internship Tracker
6. E-Commerce Customer Churn Analysis
7. AI-Powered Job Market Intelligence & Skill Gap Analyzer
8. Tourism Infrastructure Spatial Analysis
9. Global Health Indicators Analysis
10. Ironman Ireland 2022: Performance Analysis

Each of the 10 needs its own detail page at `/projects/[slug]`, same pattern as
before (full STAR case study, Action-weighted).

---

## 1. Graduate Job & Internship Tracker

**Repo:** `https://github.com/SnehanSnehan/graduate-job-internship-tracker`
**Tags:** MERN, Docker, JWT Auth, REST APIs

- **Situation:** A team project (3-person) for Maynooth University's Internet
  Solutions Engineering module — university students often lose track of job/
  internship applications, deadlines, and statuses across multiple platforms.
- **Task:** Build a full-stack web app with real authentication, multi-user
  support, external API integration, and a containerized deployment — meeting
  academic requirements for layered architecture and design patterns.
- **Action:** I served as Backend Lead and Team Lead. I built the Express.js
  server, JWT authentication system, all API route handlers, and the external API
  integrations with RemoteOK (live remote job listings) and RestCountries
  (location data). I implemented the middleware chain (helmet, morgan, cors, JWT
  auth guard) and structured the backend around MVC, Repository, and Singleton
  patterns. I coordinated the team's GitLab branching strategy and repository
  setup. The frontend (React/Vite, Recharts analytics dashboard, React Context for
  auth state) and database/Docker orchestration were built by my teammates, with
  me integrating my backend work against their schemas and containers.
- **Result:** A fully working multi-user application — users register, log in with
  JWT auth, track applications through a full pipeline (Applied → Interview →
  Offer → Accepted/Rejected), pull live job listings from an external API, and
  view analytics on their application activity. Deployable end-to-end via a single
  `docker compose up` from a clean clone, with a full CI/CD pipeline on GitLab.
- **Metrics:** 2 external API integrations · 5 design patterns implemented ·
  full Docker + CI/CD deployment · multi-user with role-based (admin/user) access

---

## 2. E-Commerce Customer Churn Analysis

**Repo:** `https://github.com/SnehanSnehan/ecommerce-churn-analysis`
**Tags:** R, RFM Segmentation, Logistic regression (baseline)

- **Situation:** E-commerce businesses often only notice customers have stopped
  buying once it is too late.
- **Task:** Analyze real transaction data from a Brazilian e-commerce marketplace
  to understand churn drivers and produce concrete, data-backed retention
  recommendations, not just descriptive statistics.
- **Action:** I worked with 96,478 delivered orders from 93,358 customers
  (Olist/Kaggle dataset, Sep 2016–Oct 2018). I built an RFM (Recency, Frequency,
  Monetary) segmentation model to split customers into 5 distinct groups —
  Champions, Loyal, Potential Loyalists, At Risk, and Lost — then fitted a
  logistic regression on order history, which scored 70.78% accuracy against
  70.66% for predicting that everyone churns, so it showed no useful signal; the
  analysis therefore rests on the RFM segmentation. I translated the statistical
  output into a 3-tier business strategy (immediate/medium-term/long-term
  actions) with recommended actions for each tier.
- **Result:** Identified a 70.7% baseline churn rate and the 12,298 customers in
  the At Risk RFM segment (97% have already gone 180+ days without a purchase)
  for win-back campaigns. Illustrative scenario: if 10% of At Risk customers
  (about 1,230) moved up to Loyal-level spend (R$215 vs R$69 average), that is
  roughly R$180K in revenue.
- **Metrics:** 96,478 delivered orders from 93,358 customers analysed · 5 customer
  segments identified · 70.7% churn rate diagnosed
- **Meta description:** Analysis of 93,358 e-commerce customers found a 70.7%
  churn rate (no purchase in 180+ days) and 12,298 in the At Risk RFM segment,
  across 5 segments.
- **Note under the explorer:** Segment churn rates are partly circular: the RFM
  score includes recency, which also defines churn.
- **Segments** (customers / churn rate / average spend):

  | Segment | Customers | Churn | Avg spend |
  |---|---|---|---|
  | Champions | 8,011 | 27.5% | R$334 |
  | Loyal Customers | 31,473 | 56.7% | R$215 |
  | Potential Loyalists | 38,408 | 80.1% | R$130 |
  | At Risk | 12,298 | 97.4% | R$69 |
  | Lost | 3,168 | 100% | R$48 |

  Source of truth: customer_summary_with_segments.csv in the
  ecommerce-churn-analysis repo.

---

## 3. AI-Powered Job Market Intelligence & Skill Gap Analyzer

**Repo:** `https://github.com/SnehanSnehan/ai_job_market_intelligence`
**Tags:** Python, Streamlit, Pandas, NLP
**Live demo:** deployable via Streamlit Community Cloud (not yet deployed — see
note in Section 6 below)

- **Situation:** Job postings for AI/data roles list dozens of tools and skills,
  but it's hard to tell which ones actually matter versus which are boilerplate.
- **Task:** Build a system to extract and rank in-demand skills from real job
  postings, then let a user compare their own skill set against actual market demand.
- **Action:** I built a Python pipeline (Pandas/NumPy) to clean and process real
  job posting data, extracting and ranking the top in-demand skills per role. I
  built an interactive Streamlit dashboard where a user selects a role, sees the
  top skills ranked by frequency, and gets a personalized skill-gap analysis
  against their own profile with tailored learning recommendations, backed by
  Seaborn/Matplotlib visualizations of demand trends.
- **Result:** A working, runnable dashboard (`streamlit run src/app.py`) that
  turns raw job posting data into a personalized, actionable skill roadmap rather
  than a static report. SQL appears in 46% of the 12,217 postings analysed (67% of
  data analyst postings).
- **Metrics:** 12,217 postings analysed · SQL in 46% of postings · SQL in 67% of
  data analyst postings

---

## 4. Tourism Infrastructure Spatial Analysis

**Repo:** `https://github.com/SnehanSnehan/karnataka-tourism-spatial-analysis`
**Tags:** PostgreSQL, PostGIS, QGIS, Spatial SQL

- **Situation:** University project (CS621C – Spatial Databases, Maynooth
  University) examining how tourism infrastructure is actually distributed across
  Karnataka's districts, versus how it's assumed to be distributed.
- **Task:** Quantify infrastructure concentration and accessibility using real
  geospatial data at district scale, in a way that could support an actual
  investment/policy argument.
- **Action:** I modelled 691 tourist attractions, 1,499 hotels, and 5,854
  restaurants (OpenStreetMap + DataMeet district boundary data) in PostgreSQL 18
  with the PostGIS 3.6 extension. I wrote spatial queries using ST_Intersects
  (assigning points to districts), ST_DWithin (2km proximity/buffer analysis), and
  ST_Distance (nearest-neighbor calculations using the geography type for accurate
  meter-based distance) — plus materialized views and GIST indexes for query
  performance. I built choropleth maps in QGIS to visualize concentration by
  district.
- **Result:** Found that Bangalore alone holds 4,937 of the 8,044 facilities in the
  dataset, while rural districts like Haveri have only 12 facilities total. Also
  surfaced that rural heritage sites can be 20+ km from the nearest hotel, versus
  200-500m in urban areas.
- **Metrics:** 8,000+ facilities analyzed · 30 districts covered · 4,937 of 8,044
  facilities in Bangalore · Bangalore has 14.5x Mysore's facilities
- **Museums (explorer):** Bangalore 20, 43% of Karnataka's museums (20 of 47);
  Mysore 6

---

## 5. Global Health Indicators Analysis

**Repo:** `https://github.com/SnehanSnehan/global-health-indicators-analysis`
**Tags:** R, ggplot2, Statistical Analysis

- **Situation:** Understanding what actually drives population health outcomes
  globally requires looking past single-country statistics to real cross-country
  patterns in spending, mortality, and life expectancy.
- **Task:** Analyze World Bank indicators (World Bank Global Health Indicators
  dataset) for 1999–2023 to test specific hypotheses about healthcare spending,
  life expectancy, and mortality.
- **Action:** I cleaned and standardized country-level health data spanning over
  two decades, handling missing values and building regional groupings for
  comparison. I used R (dplyr, ggplot2, tidyr) to analyze the relationship between
  healthcare spending (as a share of GDP) and life expectancy, regional disparities in
  child mortality, and the relationship between spending and maternal mortality,
  producing a full reproducible R Markdown report with supporting visualizations.
- **Result:** Spending share of GDP and life expectancy are positively but only
  weakly related (r = 0.29 across 145 countries in 2019). Africa's median
  under-5 mortality (55.6 per 1,000) is about 9x North America's and 15x
  Europe's. Africa gained about 9 years of life expectancy between 2000 and 2019
  (54.7 to 63.9), and the gap to Europe narrowed from about 21 to about 17 years.
- **Metrics:** data spanning 1999–2023 · 4 major visualizations produced ·
  cross-country regional comparison

---

## 6. Ironman Ireland 2022: Performance Analysis

**Repo:** `https://github.com/SnehanSnehan/ironman-ireland-2022-analysis`
**Tags:** R, Statistical Analysis, Sports Analytics

- **Situation:** Endurance race performance is often discussed anecdotally —
  this project set out to quantify what actually drives finishing time using real
  competition data.
- **Task:** Analyze race data from Ironman Ireland 2022 to identify which factors
  (age, gender, race segment) most affect overall performance.
- **Action:** I processed race data from 1,045 athletes, converting race times
  from HH:MM:SS into numeric hours, extracting age from age-group categories, and
  reshaping the data for segment-level (swim/bike/run) comparison. Using R
  (dplyr, ggplot2), I analyzed performance by age group, gender, and race segment,
  and compared professional athletes against age-groupers.
- **Result:** On average, finishers spent about 1h19 swimming, 6h54 cycling and
  4h59 running. Professional athletes finished about 3.8 hours faster than
  age-groupers, and average finish time was 13.5 hours — with a weak but positive
  age-performance relationship (r = 0.19; some 50+ and 60+ athletes still posted
  competitive times).
- **Metrics:** 1,045 athletes analyzed · full 3-segment (swim/bike/run) breakdown
  · pro vs. age-group performance comparison

---

## 7. MSc Dissertation: Student Satisfaction in Irish Higher Education

(Listed first; see the order above.)

**Repo:** `https://github.com/SnehanSnehan/msc-dissertation-student-satisfaction-ireland`
**Tags:** R, Logistic regression, Ordinal regression, Survey data, Model
diagnostics, R Markdown
**Link label:** Dissertation and code →

- **Situation:** In the StudentSurvey.ie data, the number of international
  Masters Taught respondents grew by about 82% between 2019 and 2023, from just
  over a third of respondents to just over half. It was not clear whether
  international and Irish students were equally satisfied with their experience,
  or whether any difference depended on what and how they studied.
- **Card summary:** Do international and Irish Masters students in Ireland differ
  in satisfaction, and does it depend on how and what they study?
- **Task:** For my MSc dissertation at Maynooth University, find out whether
  international and Irish Masters Taught students report different overall
  satisfaction, and what explains any difference.
- **Action:** I used StudentSurvey.ie data from 2019 and 2023 (5,745 and 7,188
  Masters Taught students), obtained from the Irish Social Science Data Archive
  under licence. I cleaned and harmonised the two survey waves in R and checked
  that the roughly 27% of respondents with no satisfaction answer were similar
  across the groups I could measure. I compared candidate logistic regression
  models using AIC and likelihood ratio tests, and chose one with a three-way
  interaction between domicile, study mode and field of study. I checked it with a
  Hosmer-Lemeshow test and ROC/AUC, checked the domicile result with ordinal
  logistic regression, and tested how the gap changed between the two years.
- **Result:** In the 2023 models, domicile on its own was not related to
  satisfaction (p = 0.945). Any difference appeared to depend on study mode and
  field of study: among full-time STEM students, international students were
  predicted to be about 7 percentage points more satisfied than Irish students,
  and in the observed 2023 rates Business was the only field where Irish students
  were ahead (81.9% vs 79.5%). In 2019, 83.0% of Irish and 77.9% of international
  students reported positive satisfaction; by 2023 both groups were at 81.5%.
  Irish satisfaction was stable, while international satisfaction rose
  significantly (p = 0.001 for the difference between the two groups' trends)
  after controlling for study mode and field of study. The survey cannot say why
  the gap closed. The model separates students only modestly (AUC 0.565), so it
  describes patterns rather than predicting individuals.
- **Metrics:** 12,933 Masters Taught students surveyed (2019 and 2023) · 5.1-point
  satisfaction gap in 2019, none in 2023 · International share of respondents
  rose from 35.7% to 52% · About 7 points: predicted international advantage in
  full-time STEM
- **Chip animation:** none (`countUp: false`); the chips always show the text
  above.
- **Meta description:** A 5.1-point satisfaction gap between Irish and
  international Masters students in 2019 was gone by 2023, when domicile alone was
  unrelated to satisfaction.
- **Data note:** The survey data is licensed from ISSDA and is not included; the
  findings are my own analysis.

---

## 8. Irish Hospital Waiting List Dashboard (Power BI)

(Listed second; see the order above. Individual project, December 2026.)

**Repo:** `https://github.com/SnehanSnehan/ntpf-waiting-list-dashboard`
**Slug:** `ntpf-waiting-list-dashboard`
**Tags:** Power BI, Power Query, DAX, Data Modelling, Star Schema

- **Situation:** The National Treatment Purchase Fund (NTPF) publishes a monthly
  snapshot of everyone on Ireland's inpatient and day-case waiting list, by
  hospital, specialty, age group and time waited. The brief came from Priya Nair,
  a performance manager. She is a fictional persona I wrote to define the brief:
  each month she needs to see how many people are waiting, how long they have
  waited, which specialties and hospitals hold the longest waits, and whether
  things are getting better, so she can decide what to raise at the monthly
  performance meeting.
- **Card summary:** How many people are on Ireland's hospital waiting list, how
  long have they waited, and where are the longest waits? A monthly Power BI
  report on NTPF open data.
- **Task:** An individual project (December 2026): build a two-page Power BI
  report she can check each month, around four KPIs I locked before building:
  people waiting, the share waiting over 18 months, the change against the same
  month a year earlier, and the longest-wait specialty, ranked only among
  specialties with 500 or more people because very small lists give unstable
  percentages.
- **Action:** In Power Query I combined the yearly CSV files, converted counts
  that arrived as text with commas into whole numbers, parsed the dd/mm/yyyy dates
  with the English (Ireland) locale, and unpivoted the four time-band columns into
  rows. I modelled the data as a star schema: two fact tables (people waiting by
  hospital and by specialty) sharing date, hospital, specialty, time-band and
  age-group dimensions. All DAX measures live in one Key Measures table and follow
  one snapshot rule: a patient waiting from January to March appears in all three
  monthly snapshots, so a period uses its latest snapshot and months are never
  added together. I locked the design from a mockup before building: 1280 x 720
  pages, a left filter panel, four KPI cards and one accent colour kept for long
  waits. Where the real data did not match the mockup I made the smallest changes:
  the time bands became 0-6, 6-12, 12-18 and 18+ months, individual hospitals
  replaced hospital groups because the data has no group field, and I added an
  Adult/Child slicer because the data splits adults and children.
- **Result:** In the 26 November 2026 snapshot, 116,162 people were waiting, 10.8%
  more than a year earlier (104,846). 10,137 of them (8.7%) had waited over 18
  months, against 8,431 (8.0%) a year earlier, a rise of 0.7 points. Since January
  2024 the list has grown 34.6% (from 86,296) and the number waiting over 18 months
  46.3% (from 6,930). Among specialties with 500 or more people, Neurosurgery has
  the highest share waiting over 18 months (33.9%, 313 of 924), followed by
  Gastro-Intestinal Surgery (30.9%, 386 of 1,249), and Galway University Hospitals
  has the most people waiting over 18 months (2,343). My recommendation:
  operations and specialty leads review Neurosurgery and Galway University
  Hospitals first, to see what is driving the long waits. Limitations: the data
  has no combined hospital-by-specialty view and no hospital group, so when a
  specialty is picked the headline figures still cover all hospitals; totals are
  the sum of the four time bands and differ slightly from NTPF's published totals
  because of disclosure control (116,162 against 116,152 in November 2026); and
  the report is a Power BI Desktop file, not a hosted live report.
- **Metrics:** 116,162 people waiting (November 2026) · 8.7% waiting over 18
  months, up 0.7 points · +10.8% on a year earlier · Neurosurgery: 33.9% waiting
  over 18 months
- **Meta description:** In November 2026, 116,162 people were on Ireland's
  inpatient and day-case waiting list and 8.7% had waited over 18 months. A Power
  BI report on NTPF data.
- **Data note:** Data: National Treatment Purchase Fund (NTPF) open data, January
  2024 to November 2026, reused under the Re-use of Public Sector Information
  Regulations.
- **Do not state** a count of hospitals or specialties: names change between
  years, so the repo docs and the raw files disagree.
- **Screenshots** (section "The report"): `public/projects/ntpf-waiting-list-dashboard/`
  `overview.jpg` and `specialty-and-hospital.jpg`, copied from `docs/screenshots`
  in the repo and labelled "Power BI report, page 1 / page 2".
- **Graphic:** `NtpfLongWaitExplorer` ("Long waits grew faster than the list").
  Every figure comes from `app/lib/ntpfData.ts`, generated from the repo's
  `data/raw` CSVs by `node scripts/generate-ntpf-data.mjs <path to data/raw>`.
  Re-run the script rather than editing the numbers by hand. Caption: Latest
  snapshot in each month, sum of the four time bands. NTPF open data.

---

## 9. Bus Stops and Car Commuting in Dublin: Spatial Regression

(Listed third; see the order above. A three-person team project for Maynooth
University's NCG613 Data Analytics Project module, December 2025 to June 2026.
The repo and report do not say who did which part: write "we" throughout, make
no claim that any part was Snehan's alone, and do not name the teammates.)

**Repo:** `https://github.com/SnehanSnehan/ncg613-dublin-car-commuting`
**Slug:** `dublin-bus-stops-car-commuting`
**Tags:** Python, Spatial Regression, GeoPandas, PySAL, Causal DAG

- **Situation, Task, Action, Result, card summary, metrics and meta
  description:** as written in `app/lib/projects.ts`, which is the copy on the
  page. Every figure comes from the saved outputs of the repo's two notebooks or
  from report/NCG613_Report.pdf; the raw data is not in the repo.
- **Key figures** (notebooks/02_spatial_regression.ipynb outputs): 5,013 Small
  Areas; OLS bus-density coefficient -0.01417 (HC3 robust SE 0.00303, t = -4.679,
  p < 0.001), 95% CI -0.0201 to -0.0082, R² = 0.304, VIFs 1.010 to 1.557;
  Moran's I of OLS residuals 0.659 (p = 0.001); robust LM-Error 357.0, robust
  LM-Lag 927.6 (both p < 0.001); Spatial Error Model (GMM) lambda 0.774,
  coefficient -0.00153 (SE 0.00169, p = 0.366), 95% CI -0.0048 to +0.0018;
  Moran's I of SEM-filtered residuals 0.094 (p = 0.001, an 86% reduction, still
  significant: write "reduced", not "removed"); Spatial Lag Model bus-density
  impacts -0.0023 direct, -0.0164 indirect, -0.0187 total; regimes 2,526 and
  2,487 areas, Chow F = 75.92 (p < 0.001), Moran's I 0.636 and 0.638 within them.
- **Hypotheses:** H1 partial (supported in OLS, rejected in SEM); H2 (effect
  stronger in short-commute areas) rejected; H3 (OLS residuals spatially
  autocorrelated) supported.
- **Do not state** LISA cluster counts or the Low-High / Low-Low labels: the
  notebook and report give different counts (1,447, 1,449 and 1,477 High-High),
  and the notebook appears to swap esda's codes 2 and 3, so its "Low-High" city
  centre cluster is most likely Low-Low. The High-High belt across Fingal and
  South Dublin is safe to describe.
- **Data note:** Data: CSO Census of Population 2022 and NTA NaPTAN bus stops.
  Raw data is not included in the repository.
- **Figures** (section "The maps"): `public/projects/dublin-bus-stops-car-commuting/`
  `bus-stops-and-car-share.png` and `lisa-car-share-clusters.png`, copied from
  `images/fig6_choropleth.png` and `images/fig10_lisa_cluster.png` in the repo,
  each captioned "Figure from the team report".
- **Graphic:** `SpatialConfoundingExplorer` ("The effect that disappeared"). All
  values live in the one `FIGURES` const at the top of the file, with comments
  citing the notebook cells. Caption: Coefficients from the team's notebooks. The
  confidence interval for the spatial error model crosses zero.
- **Banner:** `DublinCommuteIllustration` (card) and
  `DublinCommuteIllustrationLarge` (detail page): a bus stop, a bus, a car and a
  grid of map cells. Decorative only, no data.

---

## 10. Bank Customer Churn Prediction

(Listed fourth, after the Dublin bus stops project. An individual project,
December 2025 to February 2026, in Python.)

**Repo:** `https://github.com/SnehanSnehan/customer-churn-prediction`
**Slug:** `bank-customer-churn-prediction`
**Tags:** Python, Scikit-learn, Random Forest, XGBoost, SHAP

- **Situation, Task, Action, Result, card summary, metrics and meta
  description:** as written in `app/lib/projects.ts`, which is the copy on the
  page. Every figure comes from the saved outputs of
  `Churn_Project_Main_one.ipynb`, except the baseline, which is computed (see
  below).
- **Key figures** (notebook outputs): 10,000 customers, 11 features after
  encoding (gender 0/1, country one-hot with France as the reference); 2,037 left
  (20.37%), 7,963 stayed. Stratified 80/20 split: 8,000 train, 2,000 test (407
  left, 1,593 stayed). Confusion matrices on the test set:

  | Model | Accuracy | TN | FP | FN | TP | Precision | Recall | F1 |
  |---|---|---|---|---|---|---|---|---|
  | Logistic regression | 80.80% | 1,540 | 53 | 331 | 76 | 0.589 | 0.187 | 0.28 |
  | Random Forest | 86.80% | 1,551 | 42 | 222 | 185 | 0.815 | 0.455 | 0.58 |
  | XGBoost | 86.45% | 1,525 | 68 | 203 | 204 | 0.75 | 0.501 | 0.60 |

  Random Forest feature importance: age 0.358, products_number 0.272, balance
  0.090. SHAP TreeExplainer on the first 500 test rows. Average age: 44.8 for
  customers who left, 37.4 for those who stayed.
- **Baseline (computed, not in the notebook):** predicting that nobody leaves
  scores 1,593 / 2,000 = 79.65% on the test set. Lead the Result with recall and
  precision, not accuracy.
- **Do not write** "production ready", "validated for deployment" or "81%
  confidence". The notebook's documentation cell claims cross-validation, but the
  code uses one train/test split with no cross-validation, and the README's
  "86.80% accuracy" headline hides the low recall.
- **Limitations (must stay on the page):** one train/test split, no
  cross-validation; no hyperparameter tuning; class imbalance not handled (no
  class weights or resampling) and the default 0.5 threshold, hence the low
  recall; impurity-based importance can overstate continuous features; public
  Kaggle dataset. Next step: tune the threshold or class weights.
- **Data note:** Data: Bank Customer Churn dataset (Kaggle). Not included in the
  repository. (The repo's `customer_churn_project.zip` does contain a copy of the
  raw CSV; this wording was kept at Snehan's request.)
- **Graphic:** `ChurnCatchExplorer` ("Accuracy hides the misses"). A toggle
  between predicting nobody churns, logistic regression, Random Forest and
  XGBoost, showing the 407 leavers as caught or missed and the false alarms among
  the 1,593 who stayed. All values live in the one `FIGURES` const at the top of
  the file, with comments citing the notebook cells. Caption: Test set of 2,000
  customers. Counts from the confusion matrices in the notebook.
- **Banner:** `BankChurnIllustration` (card) and `BankChurnIllustrationLarge`
  (detail page): a bank, customers who stay, and customers walking away, one of
  them ringed. Decorative only, no data.
- **Skills short name:** "Bank churn". The e-commerce project's short name is
  "E-commerce churn", so the two are not confused.

---

## 6. Placeholder / follow-up notes for Claude Code

- **LinkedIn URL** — still a placeholder (`linkedin.com/in/Snehan`) unless Snehan
  has confirmed the real one; check before removing the placeholder comment.
- **Job Market Analyzer live demo** — not yet deployed anywhere live. Do NOT add a
  "live demo" link/button for this project until Snehan confirms it's actually
  been deployed (e.g. to Streamlit Community Cloud). For now, only the GitHub
  source link should appear for this project.
- **"Explainable AI for Precision Agriculture" project — REMOVE ENTIRELY** if it
  was already scaffolded into `projects.ts` or anywhere else in the codebase. No
  real repo exists for it; it must not appear anywhere on the live site.
