export type Project = {
  slug: string;
  title: string;
  tags: string[];
  githubUrl: string;
  // Text of the repo link when "Source code →" would be wrong.
  linkLabel?: string;
  demoUrl?: string;
  // A one-line note about the data, shown on the project page.
  dataNote?: string;
  // Hand-written <meta> / Open Graph description: <= 155 characters, no truncation,
  // and only claims and figures that appear on this project's page.
  metaDescription: string;
  situation: string;
  // Shorter text for the project card; the card shows `situation` without it.
  cardSummary?: string;
  task: string;
  action: string;
  result: string;
  metrics: string[];
  // false shows the metric chips as written, with no count-up animation.
  countUp?: boolean;
};

// The Home page's featured cards, by slug and in display order.
export const featuredSlugs = [
  "msc-dissertation-student-satisfaction",
  "ntpf-waiting-list-dashboard",
  "graduate-job-internship-tracker",
];

// Order below is the full /projects page order (per PROJECT_DATA_UPDATE.md).
export const projects: Project[] = [
  {
    slug: "msc-dissertation-student-satisfaction",
    title: "MSc Dissertation: Student Satisfaction in Irish Higher Education",
    tags: [
      "R",
      "Logistic regression",
      "Ordinal regression",
      "Survey data",
      "Model diagnostics",
      "R Markdown",
    ],
    githubUrl: "https://github.com/SnehanSnehan/msc-dissertation-student-satisfaction-ireland",
    linkLabel: "Dissertation and code →",
    dataNote:
      "The survey data is licensed from ISSDA and is not included; the findings are my own analysis.",
    metaDescription:
      "A 5.1-point satisfaction gap between Irish and international Masters students in 2019 was gone by 2023, when domicile alone was unrelated to satisfaction.",
    situation:
      "In the StudentSurvey.ie data, the number of international Masters Taught respondents grew by about 82% between 2019 and 2023, from just over a third of respondents to just over half. It was not clear whether international and Irish students were equally satisfied with their experience, or whether any difference depended on what and how they studied.",
    cardSummary:
      "Do international and Irish Masters students in Ireland differ in satisfaction, and does it depend on how and what they study?",
    task: "For my MSc dissertation at Maynooth University, find out whether international and Irish Masters Taught students report different overall satisfaction, and what explains any difference.",
    action:
      "I used StudentSurvey.ie data from 2019 and 2023 (5,745 and 7,188 Masters Taught students), obtained from the Irish Social Science Data Archive under licence. I cleaned and harmonised the two survey waves in R and checked that the roughly 27% of respondents with no satisfaction answer were similar across the groups I could measure. I compared candidate logistic regression models using AIC and likelihood ratio tests, and chose one with a three-way interaction between domicile, study mode and field of study. I checked it with a Hosmer-Lemeshow test and ROC/AUC, checked the domicile result with ordinal logistic regression, and tested how the gap changed between the two years.",
    result:
      "In the 2023 models, domicile on its own was not related to satisfaction (p = 0.945). Any difference appeared to depend on study mode and field of study: among full-time STEM students, international students were predicted to be about 7 percentage points more satisfied than Irish students, and in the observed 2023 rates Business was the only field where Irish students were ahead (81.9% vs 79.5%). In 2019, 83.0% of Irish and 77.9% of international students reported positive satisfaction; by 2023 both groups were at 81.5%. Irish satisfaction was stable, while international satisfaction rose significantly (p = 0.001 for the difference between the two groups' trends) after controlling for study mode and field of study. The survey cannot say why the gap closed. The model separates students only modestly (AUC 0.565), so it describes patterns rather than predicting individuals.",
    metrics: [
      "12,933 Masters Taught students surveyed (2019 and 2023)",
      "5.1-point satisfaction gap in 2019, none in 2023",
      "International share of respondents rose from 35.7% to 52%",
      "About 7 points: predicted international advantage in full-time STEM",
    ],
    countUp: false,
  },
  {
    slug: "ntpf-waiting-list-dashboard",
    title: "Irish Hospital Waiting List Dashboard (Power BI)",
    tags: ["Power BI", "Power Query", "DAX", "Data Modelling", "Star Schema"],
    githubUrl: "https://github.com/SnehanSnehan/ntpf-waiting-list-dashboard",
    dataNote:
      "Data: National Treatment Purchase Fund (NTPF) open data, January 2024 to November 2026, reused under the Re-use of Public Sector Information Regulations.",
    metaDescription:
      "In November 2026, 116,162 people were on Ireland's inpatient and day-case waiting list and 8.7% had waited over 18 months. A Power BI report on NTPF data.",
    situation:
      "The National Treatment Purchase Fund (NTPF) publishes a monthly snapshot of everyone on Ireland's inpatient and day-case waiting list, by hospital, specialty, age group and time waited. The brief came from Priya Nair, a performance manager. She is a fictional persona I wrote to define the brief: each month she needs to see how many people are waiting, how long they have waited, which specialties and hospitals hold the longest waits, and whether things are getting better, so she can decide what to raise at the monthly performance meeting.",
    cardSummary:
      "How many people are on Ireland's hospital waiting list, how long have they waited, and where are the longest waits? A monthly Power BI report on NTPF open data.",
    task: "An individual project (December 2026): build a two-page Power BI report she can check each month, around four KPIs I locked before building: people waiting, the share waiting over 18 months, the change against the same month a year earlier, and the longest-wait specialty, ranked only among specialties with 500 or more people because very small lists give unstable percentages.",
    action:
      "In Power Query I combined the yearly CSV files, converted counts that arrived as text with commas into whole numbers, parsed the dd/mm/yyyy dates with the English (Ireland) locale, and unpivoted the four time-band columns into rows. I modelled the data as a star schema: two fact tables (people waiting by hospital and by specialty) sharing date, hospital, specialty, time-band and age-group dimensions. All DAX measures live in one Key Measures table and follow one snapshot rule: a patient waiting from January to March appears in all three monthly snapshots, so a period uses its latest snapshot and months are never added together. I locked the design from a mockup before building: 1280 x 720 pages, a left filter panel, four KPI cards and one accent colour kept for long waits. Where the real data did not match the mockup I made the smallest changes: the time bands became 0-6, 6-12, 12-18 and 18+ months, individual hospitals replaced hospital groups because the data has no group field, and I added an Adult/Child slicer because the data splits adults and children.",
    result:
      "In the 26 November 2026 snapshot, 116,162 people were waiting, 10.8% more than a year earlier (104,846). 10,137 of them (8.7%) had waited over 18 months, against 8,431 (8.0%) a year earlier, a rise of 0.7 points. Since January 2024 the list has grown 34.6% (from 86,296) and the number waiting over 18 months 46.3% (from 6,930). Among specialties with 500 or more people, Neurosurgery has the highest share waiting over 18 months (33.9%, 313 of 924), followed by Gastro-Intestinal Surgery (30.9%, 386 of 1,249), and Galway University Hospitals has the most people waiting over 18 months (2,343). My recommendation: operations and specialty leads review Neurosurgery and Galway University Hospitals first, to see what is driving the long waits. Limitations: the data has no combined hospital-by-specialty view and no hospital group, so when a specialty is picked the headline figures still cover all hospitals; totals are the sum of the four time bands and differ slightly from NTPF's published totals because of disclosure control (116,162 against 116,152 in November 2026); and the report is a Power BI Desktop file, not a hosted live report.",
    metrics: [
      "116,162 people waiting (November 2026)",
      "8.7% waiting over 18 months, up 0.7 points",
      "+10.8% on a year earlier",
      "Neurosurgery: 33.9% waiting over 18 months",
    ],
  },
  {
    slug: "dublin-bus-stops-car-commuting",
    title: "Bus Stops and Car Commuting in Dublin: Spatial Regression",
    tags: ["Python", "Spatial Regression", "GeoPandas", "PySAL", "Causal DAG"],
    githubUrl: "https://github.com/SnehanSnehan/ncg613-dublin-car-commuting",
    dataNote:
      "Data: CSO Census of Population 2022 and NTA NaPTAN bus stops. Raw data is not included in the repository.",
    metaDescription:
      "More bus stops went with less car commuting in Dublin in an ordinary regression (p < 0.001), but not once spatial clustering was modelled (p = 0.366).",
    situation:
      "A three-person team project for Maynooth University's NCG613 Data Analytics Project module (December 2025 to June 2026). In the 2022 Census, an average of 38% of workers in each of Dublin's 5,013 Census Small Areas commuted by car. Bus stops cluster in the inner city, where car commuting is lowest, so it looks as if more bus stops mean less driving. But 4,769 of the 5,013 areas (95.1%) have no bus stop at all, and the dense inner city could explain both the bus stops and the low car use. The question was whether bus stops still mattered once those other factors were controlled.",
    cardSummary:
      "Do more bus stops mean less car commuting in Dublin? A three-person team project: a spatial regression on 5,013 Census Small Areas.",
    task: "Answer our research question: to what extent does bus stop density explain the share of workers commuting by car across Dublin's Small Areas (Dublin City, Fingal, South Dublin and Dún Laoghaire–Rathdown), once other factors are controlled? We set three hypotheses. H1: areas with more bus stops have a lower car share in an ordinary regression. H2: the bus-stop effect is stronger in areas where more workers have short commutes. H3: the ordinary regression's residuals cluster in space, so neighbouring areas are not independent.",
    action:
      "We drew a causal diagram (DAG) in DAGitty to choose the controls: population density, socioeconomic status (the share of workers in unskilled jobs), the share of short commutes and the share working from home. The DAG treats car ownership as a mediator: bus stops can affect driving through car ownership, so controlling for it would hide part of the effect we wanted to measure, and we left it out. In Python (geopandas, libpysal, esda, spreg, statsmodels) we fitted an ordinary least squares (OLS) regression with HC3 robust standard errors, because the residual spread was uneven, and checked collinearity with variance inflation factors (all 1.56 or below). We measured how strongly the residuals clustered with Moran's I, using Queen contiguity weights between neighbouring areas, and mapped where they clustered with LISA. Robust Lagrange Multiplier tests found both kinds of spatial dependence (LM-Error 357.0, LM-Lag 927.6, both p < 0.001). The larger lag statistic points to a Spatial Lag Model by the usual rule, but we chose a Spatial Error Model, estimated by GMM, because the clustering reflects geography we could not measure, such as rail corridors and planning history, rather than one area's driving causing its neighbours'. We also fitted the Spatial Lag Model for comparison; its residuals were still clustered. Finally we split the areas at the median short-commute share (2,526 and 2,487 areas), fitted each half separately and compared them with a Chow test.",
    result:
      "Bus-stop density looked significant in the ordinary regression, but the effect disappeared once spatial clustering was modelled, so the OLS result was spatial confounding, not a bus effect. In OLS, the coefficient for bus-stop density (log of stops per km²) was −0.0142 (HC3 robust SE 0.003, t = −4.68, p < 0.001; R² = 0.304), but the residuals were strongly clustered (Moran's I 0.659, p = 0.001). In the Spatial Error Model (λ = 0.774) it fell to −0.0015 (p = 0.366, 95% CI about −0.005 to +0.002). Moran's I of the filtered residuals fell to 0.094, an 86% reduction, but it was still statistically significant, so the clustering was reduced, not removed. H1 was partly supported: supported in OLS, rejected in the Spatial Error Model. H2 was rejected: the two halves did differ (Chow F = 75.92, p < 0.001), but the bus-stop effect was slightly larger in the long-commute half, and the residuals still clustered within each half (Moran's I about 0.64). H3 was supported. A LISA map showed a continuous belt of high car commuting across Fingal and South Dublin. Limitations: area-level data cannot say what individual commuters do (the ecological fallacy); the results depend on the Small Area boundaries (the modifiable areal unit problem); the residual clustering was reduced but not fully removed; NaPTAN records where stops are, not how often buses call, so the bus measure is a rough proxy; and the data are from one year, so they show associations, not what adding bus stops would do.",
    metrics: [
      "5,013 Census Small Areas",
      "OLS bus-stop effect: −0.0142, p < 0.001",
      "Spatial error model: −0.0015, p = 0.366",
      "Moran's I of residuals: 0.659 → 0.094",
    ],
    countUp: false,
  },
  {
    slug: "bank-customer-churn-prediction",
    title: "Bank Customer Churn Prediction",
    tags: ["Python", "Scikit-learn", "Random Forest", "XGBoost", "SHAP"],
    githubUrl: "https://github.com/SnehanSnehan/customer-churn-prediction",
    dataNote: "Data: Bank Customer Churn dataset (Kaggle). The notebook downloads it from Kaggle.",
    metaDescription:
      "Saying nobody churns already scores 79.65%. A Random Forest caught 185 of the 407 bank customers who left; XGBoost caught 204, with more false alarms.",
    situation:
      "A bank that only notices customers leaving once they have gone has no chance to keep them. The Bank Customer Churn dataset on Kaggle describes 10,000 customers: credit score, country, gender, age, years with the bank, balance, number of products, whether they have a credit card, whether they are an active member and estimated salary, and whether they left. 2,037 of them (20.37%) left and 7,963 stayed. With four in five customers staying, a model can look accurate while catching very few of the people who leave.",
    cardSummary:
      "Which bank customers are about to leave? Three models on 10,000 customers, judged on how many leavers they catch, not only on accuracy.",
    task: "An individual project (December 2025 to February 2026): train models that flag the customers likely to leave, find out which customer details drive the predictions, and package the best model so it can score a new customer.",
    action:
      "In Python I encoded gender as 0 or 1 and country as two one-hot columns (Germany and Spain, with France as the reference), dropped the customer ID, and so had 11 features. I split the data 80/20 in scikit-learn, with stratification so both sets kept the same churn rate: 8,000 customers to train on and 2,000 to test, of whom 407 had left and 1,593 had stayed. I scaled the features with StandardScaler, fitted on the training set only. I trained three models on the same split: logistic regression and a Random Forest (100 trees, maximum depth 10) in scikit-learn, and XGBoost (100 trees, depth 6, learning rate 0.1), and compared their confusion matrices, precision and recall for the customers who left, as well as accuracy. To see what drove the Random Forest, I ranked its feature importances and ran SHAP (TreeExplainer) on 500 test customers. Finally I saved the trained models and the scaler, and wrote a prediction function that takes one customer's details and returns a churn probability and a risk level.",
    result:
      "Saying nobody churns already scores 79.65%. The Random Forest catches 185 of the 407 customers who left; XGBoost catches 204, with more false alarms. (The 79.65% is computed from the test set, where 1,593 of the 2,000 customers stayed; the notebook does not report it.) The Random Forest had the highest accuracy, 86.80%, and the fewest false alarms: it wrongly flagged 42 of the 1,593 customers who stayed, so 81.5% of the customers it flagged really left (precision 0.815), but it missed 222 of the leavers (recall 0.455, F1 0.58). XGBoost (86.45% accuracy) flagged 68 customers who stayed (precision 0.75) and caught half the leavers (recall 0.501, F1 0.60). Logistic regression reached 80.80% accuracy, only 1.15 points above predicting that nobody leaves, and caught 76 of the 407. In the Random Forest, age (importance 0.358) and number of products (0.272) mattered most; the customers who left were 44.8 years old on average, against 37.4 for those who stayed. Limitations: the models were compared on one train/test split, with no cross-validation, and with fixed settings and no hyperparameter tuning. The class imbalance was not handled (no class weights or resampling) and every model used the default 0.5 threshold, which is why recall is low. Impurity-based feature importance can overstate continuous features such as age and balance. The data is a public Kaggle dataset. Next step: tune the threshold or the class weights to trade some precision for more recall.",
    metrics: [
      "10,000 bank customers, 20.37% left",
      "79.65% accuracy for predicting nobody leaves",
      "Random Forest: 185 of 407 leavers caught",
      "XGBoost: 204 of 407 leavers caught",
    ],
  },
  {
    slug: "graduate-job-internship-tracker",
    title: "Graduate Job & Internship Tracker",
    tags: ["MERN", "Docker", "JWT Auth", "REST APIs"],
    githubUrl: "https://github.com/SnehanSnehan/graduate-job-internship-tracker",
    metaDescription:
      "A multi-user job and internship application tracker with JWT auth, 2 external API integrations and 5 design patterns. Deployable with docker compose up.",
    situation:
      "A team project (3-person) for Maynooth University's Internet Solutions Engineering module — university students often lose track of job/internship applications, deadlines, and statuses across multiple platforms.",
    task: "Build a full-stack web app with real authentication, multi-user support, external API integration, and a containerized deployment — meeting academic requirements for layered architecture and design patterns.",
    action:
      "I served as Backend Lead and Team Lead. I built the Express.js server, JWT authentication system, all API route handlers, and the external API integrations with RemoteOK (live remote job listings) and RestCountries (location data). I implemented the middleware chain (helmet, morgan, cors, JWT auth guard) and structured the backend around MVC, Repository, and Singleton patterns. I coordinated the team's GitLab branching strategy and repository setup. The frontend (React/Vite, Recharts analytics dashboard, React Context for auth state) and database/Docker orchestration were built by my teammates, with me integrating my backend work against their schemas and containers.",
    result:
      "A fully working multi-user application — users register, log in with JWT auth, track applications through a full pipeline (Applied → Interview → Offer → Accepted/Rejected), pull live job listings from an external API, and view analytics on their application activity. Deployable end-to-end via a single `docker compose up` from a clean clone, with a full CI/CD pipeline on GitLab.",
    metrics: [
      "2 external API integrations",
      "5 design patterns implemented",
      "full Docker + CI/CD deployment",
      "multi-user with role-based (admin/user) access",
    ],
  },
  {
    slug: "ecommerce-churn-analysis",
    title: "E-Commerce Customer Churn Analysis",
    tags: ["R", "RFM Segmentation", "Logistic regression (baseline)"],
    githubUrl: "https://github.com/SnehanSnehan/ecommerce-churn-analysis",
    metaDescription:
      "Analysis of 93,358 e-commerce customers found a 70.7% churn rate (no purchase in 180+ days) and 12,298 in the At Risk RFM segment, across 5 segments.",
    situation:
      "E-commerce businesses often only notice customers have stopped buying once it is too late.",
    task: "Analyze real transaction data from a Brazilian e-commerce marketplace to understand churn drivers and produce concrete, data-backed retention recommendations, not just descriptive statistics.",
    action:
      "I worked with 96,478 delivered orders from 93,358 customers (Olist/Kaggle dataset, Sep 2016–Oct 2018). I built an RFM (Recency, Frequency, Monetary) segmentation model to split customers into 5 distinct groups — Champions, Loyal, Potential Loyalists, At Risk, and Lost — then fitted a logistic regression on order history, which scored 70.78% accuracy against 70.66% for predicting that everyone churns, so it showed no useful signal; the analysis therefore rests on the RFM segmentation. I translated the statistical output into a 3-tier business strategy (immediate/medium-term/long-term actions) with recommended actions for each tier.",
    result:
      "Identified a 70.7% baseline churn rate and the 12,298 customers in the At Risk RFM segment (97% have already gone 180+ days without a purchase) for win-back campaigns. Illustrative scenario: if 10% of At Risk customers (about 1,230) moved up to Loyal-level spend (R$215 vs R$69 average), that is roughly R$180K in revenue.",
    metrics: [
      "96,478 delivered orders from 93,358 customers analysed",
      "5 customer segments identified",
      "70.7% churn rate diagnosed",
    ],
  },
  {
    slug: "ai-job-market-intelligence",
    title: "AI-Powered Job Market Intelligence & Skill Gap Analyzer",
    tags: ["Python", "Streamlit", "Pandas", "NLP"],
    githubUrl: "https://github.com/SnehanSnehan/ai_job_market_intelligence",
    // No live demo link — not yet deployed. Do not add one until confirmed deployed
    // (e.g. Streamlit Community Cloud), per PROJECT_DATA_UPDATE.md Section 6.
    metaDescription:
      "SQL appears in 46% of the 12,217 job postings analysed (67% of data analyst postings). A Streamlit dashboard adds a personalized skill-gap analysis.",
    situation:
      "Job postings for AI/data roles list dozens of tools and skills, but it's hard to tell which ones actually matter versus which are boilerplate.",
    task: "Build a system to extract and rank in-demand skills from real job postings, then let a user compare their own skill set against actual market demand.",
    action:
      "I built a Python pipeline (Pandas/NumPy) to clean and process real job posting data, extracting and ranking the top in-demand skills per role. I built an interactive Streamlit dashboard where a user selects a role, sees the top skills ranked by frequency, and gets a personalized skill-gap analysis against their own profile with tailored learning recommendations, backed by Seaborn/Matplotlib visualizations of demand trends.",
    result:
      "A working, runnable dashboard (`streamlit run src/app.py`) that turns raw job posting data into a personalized, actionable skill roadmap rather than a static report. SQL appears in 46% of the 12,217 postings analysed (67% of data analyst postings).",
    metrics: [
      "12,217 postings analysed",
      "SQL in 46% of postings",
      "SQL in 67% of data analyst postings",
    ],
  },
  {
    slug: "tourism-spatial-analysis",
    title: "Tourism Infrastructure Spatial Analysis",
    tags: ["PostgreSQL", "PostGIS", "QGIS", "Spatial SQL"],
    githubUrl: "https://github.com/SnehanSnehan/karnataka-tourism-spatial-analysis",
    metaDescription:
      "Bangalore holds 4,937 of the 8,044 tourism facilities in the dataset, 14.5x Mysore's. Spatial SQL and PostGIS analysis of Karnataka's districts.",
    situation:
      "University project (CS621C – Spatial Databases, Maynooth University) examining how tourism infrastructure is actually distributed across Karnataka's districts, versus how it's assumed to be distributed.",
    task: "Quantify infrastructure concentration and accessibility using real geospatial data at district scale, in a way that could support an actual investment/policy argument.",
    action:
      "I modelled 691 tourist attractions, 1,499 hotels, and 5,854 restaurants (OpenStreetMap + DataMeet district boundary data) in PostgreSQL 18 with the PostGIS 3.6 extension. I wrote spatial queries using ST_Intersects (assigning points to districts), ST_DWithin (2km proximity/buffer analysis), and ST_Distance (nearest-neighbor calculations using the geography type for accurate meter-based distance) — plus materialized views and GIST indexes for query performance. I built choropleth maps in QGIS to visualize concentration by district.",
    result:
      "Found that Bangalore alone holds 4,937 of the 8,044 facilities in the dataset, while rural districts like Haveri have only 12 facilities total. Also surfaced that rural heritage sites can be 20+ km from the nearest hotel, versus 200-500m in urban areas.",
    metrics: [
      "8,000+ facilities analyzed",
      "30 districts covered",
      "4,937 of 8,044 facilities in Bangalore",
      "Bangalore has 14.5x Mysore's facilities",
    ],
  },
  {
    slug: "global-health-indicators-analysis",
    title: "Global Health Indicators Analysis",
    tags: ["R", "ggplot2", "Statistical Analysis"],
    githubUrl: "https://github.com/SnehanSnehan/global-health-indicators-analysis",
    metaDescription:
      "Spending share of GDP and life expectancy are positively but only weakly related (r = 0.29 across 145 countries in 2019), using World Bank indicators.",
    situation:
      "Understanding what actually drives population health outcomes globally requires looking past single-country statistics to real cross-country patterns in spending, mortality, and life expectancy.",
    task: "Analyze World Bank indicators (World Bank Global Health Indicators dataset) for 1999–2023 to test specific hypotheses about healthcare spending, life expectancy, and mortality.",
    action:
      "I cleaned and standardized country-level health data spanning over two decades, handling missing values and building regional groupings for comparison. I used R (dplyr, ggplot2, tidyr) to analyze the relationship between healthcare spending (as a share of GDP) and life expectancy, regional disparities in child mortality, and the relationship between spending and maternal mortality, producing a full reproducible R Markdown report with supporting visualizations.",
    result:
      "Spending share of GDP and life expectancy are positively but only weakly related (r = 0.29 across 145 countries in 2019). Africa's median under-5 mortality (55.6 per 1,000) is about 9x North America's and 15x Europe's. Africa gained about 9 years of life expectancy between 2000 and 2019 (54.7 to 63.9), and the gap to Europe narrowed from about 21 to about 17 years.",
    metrics: [
      "data spanning 1999–2023",
      "4 major visualizations produced",
      "cross-country regional comparison",
    ],
  },
  {
    slug: "ironman-ireland-2022-analysis",
    title: "Ironman Ireland 2022: Performance Analysis",
    tags: ["R", "Statistical Analysis", "Sports Analytics"],
    githubUrl: "https://github.com/SnehanSnehan/ironman-ireland-2022-analysis",
    metaDescription:
      "What drives finishing time at Ironman Ireland 2022? On average, finishers spent about 1h19 swimming, 6h54 cycling and 4h59 running.",
    situation:
      "Endurance race performance is often discussed anecdotally — this project set out to quantify what actually drives finishing time using real competition data.",
    task: "Analyze race data from Ironman Ireland 2022 to identify which factors (age, gender, race segment) most affect overall performance.",
    action:
      "I processed race data from 1,045 athletes, converting race times from HH:MM:SS into numeric hours, extracting age from age-group categories, and reshaping the data for segment-level (swim/bike/run) comparison. Using R (dplyr, ggplot2), I analyzed performance by age group, gender, and race segment, and compared professional athletes against age-groupers.",
    result:
      "On average, finishers spent about 1h19 swimming, 6h54 cycling and 4h59 running. Professional athletes finished about 3.8 hours faster than age-groupers, and average finish time was 13.5 hours — with a weak but positive age-performance relationship (r = 0.19; some 50+ and 60+ athletes still posted competitive times).",
    metrics: [
      "1,045 athletes analyzed",
      "full 3-segment (swim/bike/run) breakdown",
      "pro vs. age-group performance comparison",
    ],
  },
];
