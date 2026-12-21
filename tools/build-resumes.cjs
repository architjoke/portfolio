// Builds four ATS-friendly, one-page A4 résumés (one per target role).
// Run from the repo root:  node tools/build-resumes.cjs
// Needs Playwright with Chromium, and the Carlito or Calibri font installed
// (Carlito ships with LibreOffice; on Windows, Calibri is used automatically).
//
// ATS rules this follows: one column, real text (no images or layout tables),
// standard section names, name first in reading order, full "Mon YYYY – Mon YYYY"
// dates, a TrueType font, the target job title under the name, keywords that
// match job descriptions — and only claims the code or records back up.
// These PDFs are public: never add a phone number here.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const GH = "https://github.com/architjoke/";
const contact = [
  ["Rohtak, Haryana, India", null],
  ["architgupta147@gmail.com", "mailto:architgupta147@gmail.com"],
  ["linkedin.com/in/archit-gupta-41379b293", "https://www.linkedin.com/in/archit-gupta-41379b293"],
  ["github.com/architjoke", "https://github.com/architjoke"],
  ["architjoke.github.io/portfolio", "https://architjoke.github.io/portfolio/"],
];

// ---------- shared, verified facts ----------
const MSG = { title: "AI Engineer Intern", org: "MSG Technologies", where: "Remote", when: "Aug 2026 – Present" };
const INFOSYS = { title: "Artificial Intelligence Intern", org: "Infosys Springboard", where: "Virtual", when: "Sep 2025 – Nov 2025",
  b: ["Built ImpactSense, a machine learning pipeline that predicts earthquake impact from seismic data, covering data cleaning, feature engineering and hyperparameter tuning of Random Forest, XGBoost and Decision Tree models in scikit-learn."] };
const B = {
  ppap: "Building a <b>PPAP automation platform</b> for a manufacturing client from scratch: the backend reads vector-PDF engineering drawings, extracts dimensions, GD&amp;T and notes, balloons every feature and generates PPAP documents in the customer’s Excel and PDF templates.",
  arch: "Architected a <b>FastAPI, PostgreSQL and AWS S3</b> modular monolith with 15+ business modules, multi-tenant row-level security, role-based access control (RBAC), audit trail, virus-scanned uploads and a PostgreSQL-backed background job queue.",
  pipe: "Developed the document AI extraction pipeline (PDF parsing, layout analysis, ISO 286 and ISO 2768 tolerance parsing) with integration points for self-hosted ML models, covered by integration and end-to-end tests.",
  cma: "Shipped production code to live client projects: a SaaS US CMA learning platform (Node.js and TypeScript REST APIs, assessment logic, database schema design) and an AI road inspection system.",
  scope: "Translated the client’s manual PPAP process into product requirements for the platform (drawing intake, feature ballooning, report generation in their own templates), so engineers review results instead of typing them.",
};
const PROJ = {
  ul: { name: "University Living: AI Lead Scoring Platform", repo: "University-Living-MVP", stack: "TypeScript, FastAPI, Whisper, Gemini, LightGBM, microservices",
    b: ["Built a four-service prototype that unifies website, WhatsApp, CRM and call signals; Whisper transcribes calls, personal data is masked and the Gemini LLM extracts student intent.",
        "Scores leads on readiness, fit, engagement and urgency with an explanation and a suggested reply for each; evaluated a parallel LightGBM model. 400+ automated tests."] },
  road: { name: "AI Road Inspection System", repo: "Road-Inspection", stack: "Python, Flask, YOLOv8, OpenCV, PostgreSQL, PostGIS, Leaflet.js",
    b: ["Municipal platform that detects cracks and potholes with a YOLOv8 computer vision model (RDD2022 classes), runs analysis in background workers and maps each report by ward with PostGIS and Leaflet.",
        "Verifies repairs by aligning before and after photos with OpenCV ORB and RANSAC and scoring them with SSIM; supports live camera and GPS capture and PDF, CSV and Excel report export."] },
  quiz: { name: "CMA Quiz Module: Exam Preparation Platform", repo: "Quiz-Module", stack: "React, Node.js, Express, TypeScript, Prisma, PostgreSQL, Zod",
    b: ["Full-stack question bank, practice mode and timed mock tests with server-side answer keys and scoring; expired attempts auto-submit.",
        "Idempotent submission handling prevents double scoring under retries; JWT auth with rotating, hashed refresh tokens and reuse detection; RBAC and a readiness score."] },
  quake: { name: "Earthquake Impact Prediction (ImpactSense)", repo: "earthquake-impact-app", stack: "Python, scikit-learn, XGBoost, Random Forest, Pandas",
    b: ["Trained and tuned an ensemble of XGBoost, Random Forest and Decision Tree models on seismic records and served it as an interactive app that estimates impact from magnitude, depth and distance."] },
  gan: { name: "DCGAN Fashion Image Generator", repo: "DCGAN", stack: "Python, TensorFlow, Keras, deep learning",
    b: ["Implemented a deep convolutional GAN with custom generator and discriminator, batch normalization and a custom training loop that synthesizes Fashion-MNIST images, with GIF output tracking progress across epochs."] },
  video: { name: "Video Platform Backend", repo: "Javascript-Backend-Learning-Project", stack: "Node.js, Express, MongoDB, Cloudinary, JWT",
    b: ["REST API for a video-sharing platform with JWT access and refresh tokens, Cloudinary media uploads and MongoDB aggregation pipelines for channels, subscriptions and watch history."] },
  carbon: { name: "CarbonX: Tokenized Carbon Credits", repo: "carbonx-tokenized-carbon-credits", stack: "Solidity, Hardhat, Web3, JavaScript",
    b: ["Shipped a working carbon-credit trading MVP with smart contracts within a 24-hour hackathon, using AI coding tools to learn the stack quickly."] },
};
const EDU = { title: "B.Tech in Computer Science and Engineering", org: "Jaypee University, Anoopshahr", when: "Aug 2024 – May 2027 (Expected)",
  b: ["CGPA: 8.8/10. Coursework: Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, DBMS, Computer Networks, Machine Learning."] };
const ACH = {
  rank: "Top Ranker in Algorithms and Problem Solving (Jaypee University Anoopshahr and JIIT); 20+ AI certifications (Infosys Springboard); NEP Saarthi Campus Ambassador.",
  hack: "10+ hackathons, including RIDEhack 2024 and 2025 (Top 50 pan-India), Unstoppable Hackathon at LNMIIT Jaipur (Top 200 of 2,600+ teams), Amazon ML Challenge and a national hackathon at IIT Madras.",
  cert: "20+ artificial intelligence certifications from Infosys Springboard; NEP Saarthi Campus Ambassador.",
  leet: "250+ problems solved on LeetCode (leetcode.com/u/architgupta147).",
};
const AITOOLS = "Claude Code, Cursor, ChatGPT, Gemini (spec-first prompting, AI-assisted testing and code review)";

// ---------- the four versions ----------
const roles = {
  AI_Engineer: {
    headline: "AI Engineer",
    summary: "AI Engineer Intern with hands-on experience taking AI from a client’s problem to production. Building a document AI platform from scratch at MSG Technologies that turns engineering drawings into inspection reports, and shipped LLM, speech-to-text and computer vision features across personal and client projects. Owns the backend, the model integration and the client conversation.",
    msg: [B.ppap, B.pipe, B.arch],
    projects: ["ul", "road", "quiz", "gan"],
    skills: [["AI and LLMs", "Generative AI, LLM applications (Gemini, Claude), prompt engineering, embeddings, Whisper speech-to-text, computer vision, PyTorch, TensorFlow, scikit-learn, YOLOv8, OpenCV, LightGBM, XGBoost"],
             ["Languages", "Python, TypeScript, JavaScript, SQL, C++"],
             ["Backend", "FastAPI, Flask, Node.js, Express, REST APIs, WebSockets, microservices, JWT, RBAC"],
             ["Data and DevOps", "PostgreSQL, PostGIS, Prisma, MySQL, AWS S3, Docker, Git, GitHub Actions (CI/CD), Playwright"],
             ["AI-assisted development", AITOOLS]],
    ach: ["hack", "rank"],
  },
  Software_Engineer: {
    headline: "Software Engineer (SDE)",
    summary: "Software engineer focused on backend and full-stack development. Architecting a multi-tenant FastAPI and PostgreSQL platform with row-level security, a job queue and AWS S3 at MSG Technologies, and built a full-stack exam platform with React, Node.js, Express and Prisma. Strong foundation in data structures and algorithms (Top Ranker in Algorithms and Problem Solving, 250+ LeetCode problems).",
    msg: [B.arch, B.ppap, B.cma],
    projects: ["quiz", "road", "ul", "video"],
    skills: [["Languages", "Python, TypeScript, JavaScript, C++, SQL"],
             ["Backend and web", "FastAPI, Flask, Node.js, Express, React, REST APIs, WebSockets, microservices, JWT, RBAC, Zod"],
             ["Databases and cloud", "PostgreSQL (row-level security, job queues), PostGIS, Prisma, MySQL, MongoDB, AWS S3, Docker"],
             ["Engineering practice", "Data structures and algorithms, OOP, Git, GitHub Actions (CI/CD), unit, integration and end-to-end testing, Playwright"],
             ["AI", "YOLOv8, OpenCV, scikit-learn, PyTorch, Whisper, Gemini; " + AITOOLS]],
    ach: ["rank", "leet", "hack"],
  },
  AI_Product: {
    headline: "AI Product Intern / Associate Product Manager",
    summary: "Engineer with a product mindset who understands the business problem, works through it with users and then builds the solution. At MSG Technologies, translated a manufacturer’s manual PPAP paperwork into a product and is building it end to end. Prototypes quickly with AI tools and designs AI features that explain their output.",
    msg: [B.ppap, B.scope, B.cma],
    projects: ["ul", "road", "quiz", "carbon"],
    skills: [["Product", "Product requirements, user and workflow discovery, scoping and prioritization, rapid prototyping, stakeholder communication, explainable AI"],
             ["AI", "Generative AI, LLM features (Gemini, Claude), Whisper, computer vision (YOLOv8), lead scoring, machine learning model evaluation"],
             ["Technical", "Python, FastAPI, TypeScript, Node.js, React, REST APIs, PostgreSQL, SQL, Docker, Git"],
             ["AI-assisted development", AITOOLS]],
    ach: ["hack", "rank"],
  },
  ML_Engineer: {
    headline: "Machine Learning Engineer",
    summary: "Machine learning engineer who builds the full loop: data preprocessing, model training, evaluation and the service around the model. Trained YOLOv8 for road damage detection, built a GAN from scratch, tuned tree ensembles for earthquake impact prediction and evaluated LightGBM against an LLM-assisted scorer.",
    msg: [B.pipe, B.ppap, B.cma],
    projects: ["road", "quake", "gan", "ul"],
    skills: [["Machine learning", "Supervised learning, deep learning, feature engineering, hyperparameter tuning, model evaluation, PyTorch, TensorFlow, Keras, scikit-learn, XGBoost, LightGBM, Random Forest, GANs"],
             ["Computer vision and NLP", "YOLOv8, OpenCV (ORB, RANSAC, SSIM), object detection, Whisper speech-to-text, LLM intent extraction (Gemini)"],
             ["Data and deployment", "Python, Pandas, NumPy, Matplotlib, Jupyter, SQL, FastAPI, Flask, PostgreSQL, PostGIS, Docker, Git"],
             ["AI-assisted development", AITOOLS]],
    ach: ["hack", "rank"],
  },
};

const css = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Calibri,Carlito,"Liberation Sans",Arial,sans-serif;font-size:10.6pt;line-height:1.3;color:#1a1f2b;padding:10mm 13mm 8mm}
a{color:inherit;text-decoration:none}
h1{font-size:2.15em;line-height:1.05;letter-spacing:-.01em}
.headline{font-size:1.18em;font-weight:700;color:#0f766e;margin-top:2px}
.contact{font-size:.92em;color:#3b4456;margin-top:4px;padding-bottom:6px;border-bottom:1.5px solid #0f766e}
h2{font-size:1.02em;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;margin:8px 0 3px;border-bottom:1px solid #d3dae3;padding-bottom:1px}
.sum{margin-top:2px}
.item{margin-top:4px;break-inside:avoid}
.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.row b{font-size:1.04em}.row span{color:#3b4456;white-space:nowrap}
.meta{color:#4a5468;font-style:italic}
ul{margin:1px 0 0 14px}li{margin-top:1px}
.skills p{margin-top:1px}
`;
const sep = " | ";
const nb = (t) => t.replace(/(^|[\s(])([A-Za-z0-9.+]+(?:-[A-Za-z0-9.+]+)+)(?=[\s,.;:)]|$)/g, '$1<span style="white-space:nowrap">$2</span>');
function html(r) {
  const list = (arr) => "<ul>" + arr.map((b) => `<li>${nb(b)}</li>`).join("") + "</ul>";
  const job = (j, bullets) => `<div class="item"><div class="row"><b>${j.title}${sep}${j.org}${j.where ? sep + j.where : ""}</b><span>${j.when}</span></div>${list(bullets)}</div>`;
  const projects = r.projects.map((k) => PROJ[k]).map((p, i) =>
    `<div class="item"><div class="row"><b>${p.name}</b><span><a href="${GH + p.repo}">github.com/architjoke/${p.repo}</a></span></div><div class="meta">${p.stack}</div>${list(i < 2 ? p.b : p.b.slice(0, 1))}</div>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Archit Gupta - ${r.headline} Resume</title><style>${css}</style></head><body>
<h1>Archit Gupta</h1>
<div class="headline">${r.headline}</div>
<div class="contact">${contact.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : t).join(sep)}</div>
<h2>Summary</h2><p class="sum">${nb(r.summary)}</p>
<h2>Experience</h2>${job(MSG, r.msg)}${job(INFOSYS, INFOSYS.b)}
<h2>Projects</h2>${projects}
<h2>Technical Skills</h2><div class="skills">${r.skills.map(([a, b]) => `<p><b>${a}:</b> ${nb(b)}</p>`).join("")}</div>
<h2>Education</h2>${job(EDU, EDU.b)}
<h2>Achievements</h2>${list(r.ach.map((k) => ACH[k]))}
</body></html>`;
}

(async () => {
  const out = path.join(__dirname, "..", "assets", "resume");
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } }); // A4 at 96 dpi
  await page.emulateMedia({ media: "print" });
  for (const [key, r] of Object.entries(roles)) {
    await page.setContent(html(r), { waitUntil: "load" });
    // Shrink the type a little at a time until everything fits on one page.
    let size = 10.6, h = 0;
    for (;;) {
      h = await page.evaluate((s) => { document.body.style.fontSize = s + "pt"; return document.body.scrollHeight; }, size);
      if (h <= 1118 || size <= 9.2) break;
      size = +(size - 0.1).toFixed(1);
    }
    const file = path.join(out, `Archit_Gupta_${key}_Resume.pdf`);
    await page.pdf({ path: file, format: "A4", printBackground: true, pageRanges: "1", tagged: true });
    console.log(`${key.padEnd(18)} ${h > 1123 ? "OVERFLOWS (" + h + "px)" : "fits at " + size + "pt (" + h + "px)"}  ${path.relative(process.cwd(), file)}`);
  }
  await browser.close();
})();
