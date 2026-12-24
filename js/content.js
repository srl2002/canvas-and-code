/* ================================================================
   content.js: the words and pictures on the site

   Edit the text between the quotes, save, and the site changes.
   Nothing else needs to be touched. Blog posts live in blog-data.js.

   Two stars make text bold:  "cut the time by **70%**"
   ================================================================ */

const SITE = {

  name: "Surabhi Lambe",
  role: "Risk analyst, canvas painter and traveller, based in Mumbai.",

  /* ── THE JOURNEY (the 3D part at the top) ───────────────────── */
  journey: {
    intro: "I travel with a sketchbook and draw the moment while I’m still in it. Pick a place and the globe folds into its page.",
    places: [
      { id: "jodhpur", title: "Jodhpur", text: "Blue houses packed under a sandstone fort." },
      { id: "kerala", title: "Kerala", text: "Palms, still water and a houseboat, drawn from the bank." },
      { id: "north", title: "Northern lights", text: "A tent, an easel and the whole sky moving." },
    ],
    nextTitle: "Where should I sketch next?",
    nextText: "Choose any spot on the globe and the paper plane flies there.",
  },

  /* ── ABOUT ──────────────────────────────────────────────────── */
  about: {
    photo: { src: "images/surabhi-about.jpg", alt: "Surabhi Lambe in front of a stone pavilion in Jodhpur at dusk", caption: "Jodhpur" },
    smallPhoto: { src: "images/surabhi.jpg", alt: "Surabhi Lambe smiling and making a peace sign outdoors" },
    facts: [
      ["Based in", "Mumbai, India"],
      ["Works in", "Canvas painting, sketching, watercolour"],
      ["Also into", "Filmmaking and video editing, algorithmic trading, space and mission design, AI and machine learning, FinTech, music"],
    ],
    story: [
      {
        heading: "Wherever I go, I draw",
        text: ["I like travelling and exploring the world, and I live sketch the moments of life I find on the way."],
      },
      {
        heading: "My story as an artist",
        text: [
          "Painting is my parallel universe, one where there are no confidence intervals or regulatory findings, just colour, instinct and feeling. I had the honour of representing IIT Jodhpur at the InterIIT Cultural Meet Canvas Painting Competition at both IIT Madras (2023) and IIT Kharagpur (2024). I also served as Joint Secretary of FRAMEX, IIT Jodhpur’s video-editing and filmmaking society.",
          "I believe great art, like good risk modelling, is about seeing the patterns others miss.",
        ],
      },
      {
        heading: "Who I am at work",
        text: [
          "I’m a Senior Risk Analyst in Model Risk Management (MoRM) at Deutsche India. I graduated from IIT Jodhpur with a B.Tech in Materials Engineering, first in my department with a CGPA of 8.50.",
          "I independently validate and monitor PPNR and credit risk models across three CCAR cycles, and I led the build of a Python automation tool that cut our end-to-end validation timelines by about 70%.",
        ],
      },
    ],
  },

  /* ── PAINTINGS ──────────────────────────────────────────────────
     To add a painting:
       1. Put the photo in the images/ folder, for example images/lake.jpg
       2. Copy one { ... } block below and fill it in
     Leave image as "" and the card says "Photo coming soon".
     Filter buttons appear by themselves once there are two mediums. */
  paintings: [
    {
      title: "InterIIT Canvas, IIT Kharagpur",
      medium: "Canvas",
      year: "2024",
      image: "",
      story: "My entry for the InterIIT Cultural Meet Canvas Painting Competition, representing IIT Jodhpur.",
    },
    {
      title: "InterIIT Canvas, IIT Madras",
      medium: "Canvas",
      year: "2023",
      image: "",
      story: "My canvas entry at the InterIIT Cultural Meet, representing IIT Jodhpur.",
    },
  ],

  /* ── RESUME ─────────────────────────────────────────────────── */
  jobs: [
    {
      title: "Senior Risk Analyst",
      place: "Model Risk Management (MoRM), Deutsche India Pvt. Ltd., Mumbai",
      dates: "June 2024 to present",
      work: [
        {
          heading: "PPNR and credit risk model validation",
          points: [
            "Independently executed validations and ongoing performance monitoring of **PPNR models** across Net Interest Revenue (NIR), Deposits, and DCM (O&A Business) portfolios over **three CCAR cycles**: annual reviews, targeted validations, and revalidations under **SR 26-2 (formerly SR 11-7)** and internal MoRM standards.",
            "Challenged methodologies, assumptions, and risk-driver relationships through independent **benchmarking, sensitivity analysis, and scenario testing**; raised actionable findings on methodological weaknesses, data deficiencies, and reconciliation gaps.",
            "Validated **Probability of Default (PD) models** for Real Estate portfolios and monitored **CECL Expected Credit Loss** and **Counterparty Credit Risk RWA** models, evaluating performance, key assumptions, and risk parameter adequacy.",
            "Applied credit risk techniques across PD modelling, portfolio segmentation, risk differentiation, and rank-ordering analysis, with exposure to **IFRS 9** and CECL frameworks.",
          ],
        },
        {
          heading: "Validation automation and process improvement",
          points: [
            "Ideated and led an end-to-end **Python automation tool** for benchmark and challenger model development across PPNR use cases (OLS regression, diagnostics, backtesting, sensitivity and scenario analysis), cutting validation timelines by **~70%**. Now extending it to other risk domains for cross-team adoption.",
            "Partnered with the AI/ML team on an internal **GenAI validation-report automation tool**, reviewing LLM-generated reports for quality and policy alignment; feedback reduced validator documentation effort by **~40%**.",
          ],
        },
      ],
    },
    {
      title: "Research Intern",
      place: "Dept. of Avionics, Indian Institute of Space Science & Technology (IIST), Kerala",
      dates: "May 2023 to July 2023",
      work: [
        {
          points: [
            "Mission design for the **Ahan CubeSat** using General Mission Analysis Tool (GMAT). Performed orbital simulations via MATLAB interface to compute ground station pass counts and access times for the Ahan mission.",
            "Supervised by Dr. Priyadarshnam, Dept. of Avionics, IIST.",
          ],
        },
      ],
    },
    {
      title: "Machine Learning Intern",
      place: "Feynn Labs, remote",
      dates: "May 2022 to July 2022",
      work: [
        {
          points: [
            "**AI in Agritech:** Developed AI-based product prototypes implementing a KNN model to predict harvest season outcomes, supporting data-driven decision-making for small Agritech enterprises.",
            "**EV Market Segmentation:** Analysed global trends and developed a market entry strategy using K-means clustering and a customised marketing mix.",
            "**Bitcoin Price Prediction:** Built models using LSTM-RNN, Linear Regression, SVM, Decision Tree, and ARIMA. Linear Regression achieved the highest accuracy of **99%**.",
          ],
        },
      ],
    },
  ],

  education: [
    { title: "B.Tech, Materials Engineering", place: "Indian Institute of Technology (IIT) Jodhpur", dates: "2020 to 2024", result: "CGPA 8.50 / 10, Dept. Rank 1" },
    { title: "Class XII (MSBSHSE)", place: "Dr. Ambedkar College, Maharashtra", dates: "2018 to 2020", result: "92.62%" },
    { title: "Class X (CBSE)", place: "Narayana Vidyalayam, Maharashtra", dates: "2008 to 2018", result: "97.8%" },
  ],

  skills: [
    {
      heading: "Finance and risk analytics",
      list: ["Model Risk Management", "Model Validation", "CCAR / PPNR", "Credit Risk (PD, LGD)", "IFRS 9, CECL", "Counterparty Credit Risk RWA", "Market Risk (VaR, SVaR)", "Stress Testing", "Back-Testing", "Sensitivity & Scenario Analysis", "SR 26-2 (formerly SR 11-7)", "Regression", "Time-Series Forecasting", "Statistical Modelling", "Challenger Model Development"],
    },
    {
      heading: "Programming and data science",
      list: ["Python", "R", "SQL", "C / C++", "HTML / CSS", "NumPy", "Pandas", "Scikit-Learn", "Statsmodels", "Matplotlib", "LSTM / RNN", "K-Means Clustering"],
    },
    {
      heading: "Tools and software",
      list: ["Microsoft PowerApps", "Power BI", "Tableau", "Excel (Advanced)", "Git / GitHub", "LaTeX", "Linux", "GMAT", "MATLAB", "MS Office Suite"],
    },
  ],

  achievements: [
    "Secured **Department Rank 1** in Materials Engineering, IIT Jodhpur",
    "Ranked among the **top 1.3%** of 1.4 million+ candidates in the **JEE 2020** examination",
    "Selected for and attended **Amazon ML Summer School 2022**",
    "Represented IIT Jodhpur in **Canvas Painting, InterIIT Cultural Meet 2024**, held at IIT Kharagpur",
    "Represented IIT Jodhpur in **Canvas Painting, InterIIT Cultural Meet 2023**, held at IIT Madras",
    "Served as **Joint Secretary of FRAMEX**, Video-editing & Filmmaking Society, IIT Jodhpur (2022)",
  ],

  certifications: [
    "**Quant Finance Bootcamp 2026**, Quant Finance Institute",
    "**IFRS 9 ECL Modeling Using Python: PD, LGD & EAD from Scratch**, Udemy",
  ],

  coursework: ["Foundations of Finance", "Financial Markets", "Introduction to Risk Management", "Credit Risk Management: Frameworks & Strategies", "Introduction to Machine Learning", "Introduction to Statistics", "Linear Algebra & Differential Calculus", "Data Structures & Algorithms", "Scientific Computations", "Trends in FinTech", "GenAI for Algorithmic Trading", "Digital Product Management"],

  /* ── PROJECTS ───────────────────────────────────────────────── */
  projects: [
    {
      title: "IFRS 9 Expected Credit Loss Model (PD, LGD, EAD) in Python",
      where: "Personal project",
      dates: "Nov 2026 to present",
      text: "Building an end-to-end IFRS 9 ECL framework on public loan-level mortgage data: a PD logistic-regression scorecard with WoE/IV binning, LGD and EAD models, Stage 1/2/3 classification with SICR criteria, and scenario-weighted ECL across multiple macroeconomic scenarios.",
      tools: "IFRS 9, Credit Risk, PD, LGD, EAD, WoE / IV Scorecard, Scenario Analysis, Python",
    },
    {
      title: "Python Automation Tool for Model Validation",
      where: "Deutsche India, internal tool",
      dates: "2024 to present",
      text: "Ideated and led an end-to-end Python tool for benchmark and challenger model development and validation across PPNR use cases: data preprocessing, OLS regression, statistical diagnostics, backtesting, sensitivity and scenario analysis. Reduced end-to-end validation timelines by about 70%, and is now being extended to other risk domains for cross-team adoption.",
      tools: "Python, OLS Regression, Backtesting, PPNR, Automation, Model Validation",
    },
    {
      title: "ML Model for OES Spectrum Analysis in Additive Manufacturing",
      where: "IIT Jodhpur, final-year project",
      dates: "Jul to Dec 2023",
      by: "Supervised by Dr. Ravi K.R., IIT Jodhpur",
      text: "Developed a machine learning model to analyse Optical Emission Spectroscopy (OES) spectra for detecting defects in additive manufacturing processes, enabling real-time, non-destructive defect detection during production. The model learned to identify spectral signatures correlated with subsurface defects, significantly reducing reliance on post-production inspection.",
      tools: "Machine Learning, OES Spectroscopy, Additive Manufacturing, Python, Scikit-Learn, Signal Processing",
    },
    {
      title: "ML Approach for Metastable High Entropy Alloy Design",
      where: "IIT Jodhpur, design credit project",
      dates: "Dec 2022 to Apr 2023",
      by: "Supervised by Dr. S. S. Nene, AMDP Lab, IIT Jodhpur",
      text: "Applied machine learning to accelerate discovery of metastable High Entropy Alloys (HEAs) with remarkable mechanical properties. Used supervised learning to predict phase stability and tensile properties, dramatically reducing reliance on computationally expensive Density Functional Theory (DFT) simulations and enabling rapid composition screening.",
      tools: "High Entropy Alloys, Materials Science, Supervised Learning, Phase Stability Prediction, Python, Scikit-Learn",
    },
    {
      title: "Mission Design for Ahan CubeSat (GMAT Simulations)",
      where: "IIST Kerala, research internship",
      dates: "May to Jul 2023",
      by: "Supervised by Dr. Priyadarshnam, Dept. of Avionics, IIST",
      text: "Performed orbital mission design for the Ahan CubeSat using GMAT (General Mission Analysis Tool). Simulated orbital mechanics, computed ground station passes over the IIST facility, and calculated access times for scheduling communications and data downlinks, all via the MATLAB interface within GMAT.",
      tools: "Space Mission Design, GMAT, CubeSat, Orbital Mechanics, MATLAB, Ground Station Access",
    },
    {
      title: "Bitcoin Price Prediction & EV Market Segmentation",
      where: "Feynn Labs, ML internship",
      dates: "May to Jul 2022",
      text: "Two parallel ML projects: (1) Bitcoin price prediction using LSTM-RNN, Linear Regression, SVM, Decision Tree, and ARIMA. Linear Regression achieved 99% accuracy, with LSTM capturing longer-term temporal dependencies. (2) EV market entry strategy using K-means clustering on global EV adoption data to identify distinct market segments and design a targeted marketing mix.",
      tools: "LSTM / RNN, Time-Series Forecasting, ARIMA, K-Means Clustering, Market Segmentation, Python",
    },
    {
      title: "AI in Agritech: Harvest Season Prediction",
      where: "Feynn Labs, ML internship",
      dates: "May to Jul 2022",
      text: "Developed an AI-based product prototype for agricultural applications, implementing a K-Nearest Neighbours (KNN) model to predict harvest season outcomes based on soil conditions, weather patterns, and crop type. Designed to support data-driven decision-making for small Agritech enterprises, enabling precision farming at scale.",
      tools: "KNN Model, Agritech, AI Product Prototyping, Classification, Python, Pandas",
    },
    {
      title: "PowerApps Workflow Automation for MoRM Team",
      where: "Deutsche India, internal tool",
      dates: "2024 to present",
      text: "Designed and implemented a Microsoft PowerApps-based workflow solution for the Model Risk Management team at Deutsche Bank, tracking 1LoD Legal Entity Classification, MoRM review stages, and documentation status. Also optimised a cross-functional resource scheduling tool, improving allocation of validation resources during the high-pressure peak CCAR period.",
      tools: "Microsoft PowerApps, Process Automation, Model Risk Management, CCAR, Workflow Design",
    },
  ],

  /* ── CONTACT ────────────────────────────────────────────────── */
  contact: {
    text: "Whether you want to collaborate on a project, place an art commission, discuss risk modelling or machine learning, or simply say hello, I’d love to hear from you.",
    note: "I typically respond within 24 to 48 hours.",
    formAddress: "https://formspree.io/f/xaqlqbrp",
    reasons: ["Art Order / Commission", "Creative Collaboration", "Professional / Work Enquiry", "Blog / Interview / Feature", "General Hello"],
  },

  links: {
    email: "srlambe02@gmail.com",
    LinkedIn: "https://www.linkedin.com/in/surabhi-lambe",
    Instagram: "https://www.instagram.com/the_creative_promenade",
    GitHub: "https://github.com/srl2002",
  },
};
