/*
 * EDIT THIS FILE to add links once the project repositories are on GitHub.
 * Any link left as null stays hidden on the site, so there are never broken links.
 */
window.PORTFOLIO_CONFIG = {
  repos: {
    mis: "https://github.com/ragavan11/excel-mis-reporting-pack",
    bva: "https://github.com/ragavan11/budget-vs-actual-powerbi",
    olist: null,       // e.g. "https://github.com/ragavan11/olist-sales-delivery-analysis"
    insightflow: "https://github.com/ragavan11/AI-Powered-E-Commerce-Analytics-Platform"
  },

  // Words cycled in the hero after "Data Analyst /"
  roles: ["MIS Reporting", "Power BI Dashboards", "SQL & Excel", "Data Storytelling"],

  // Words floating on the 3D skills sphere
  sphereSkills: [
    "SQL", "Power BI", "DAX", "Excel", "XLOOKUP", "Pivot Tables", "Python", "Pandas",
    "NumPy", "MySQL", "SQLite", "Power Query", "Star Schema", "RLS", "Tableau",
    "Google Analytics", "KPI Analysis", "EDA", "Data Cleaning", "Statistics",
    "Forecasting", "RFM", "scikit-learn", "Random Forest", "KMeans", "Matplotlib",
    "Seaborn", "Streamlit", "Flask", "FAISS", "RAG", "Git", "Jupyter", "SUMIFS",
    "Window Functions", "CTEs", "Dashboards", "MIS"
  ],

  galleries: {
    mis: [
      ["assets/img/mis/01_dashboard_top.jpg", "Dashboard — month picker, KPI cards, region tables, top and bottom 5 stores"],
      ["assets/img/mis/02_dashboard_alerts_charts.jpg", "Dashboard — alert lists and sales vs target charts"],
      ["assets/img/mis/03_control.jpg", "Control sheet — PASS/FAIL status of the last refresh"],
      ["assets/img/mis/04_checks.jpg", "Checks sheet — every reconciliation check against the source totals"],
      ["assets/img/mis/05_pivots.jpg", "Pivot tables — region × month and category × region, with a slicer"]
    ],
    bva: [
      ["assets/img/bva/01_cover.jpg", "Cover — the business question and key findings"],
      ["assets/img/bva/02_executive_summary.jpg", "Executive Summary — KPI cards, actual vs budget vs last year, variance by region"],
      ["assets/img/bva/03_variance_analysis.jpg", "Variance Analysis — region → country → category matrix and waterfall"],
      ["assets/img/bva/07_drilldown_online.jpg", "Drill-down into Online — where the shortfall comes from"],
      ["assets/img/bva/04_product_drilldown.jpg", "Product Drill-down — growth vs variance scatter"],
      ["assets/img/bva/05_monthly_trend.jpg", "Monthly Trend — small multiples and a variance heat map"],
      ["assets/img/bva/08_rls_view_as_europe.jpg", "Row-level security — viewing the report as the Europe manager"]
    ]
  }
};
