# AccountIQ — AI-Powered B2B Cross-Sell & Revenue Intelligence Platform

[![Live Application](https://img.shields.io/badge/Live%20Demo-Render-blue?style=for-the-badge&logo=render)](https://accountiq-o87t.onrender.com/dashboard)
[![GitHub Repository](https://img.shields.io/badge/GitHub-tiwaria00172%2FAccountIQ-10213F?style=for-the-badge&logo=github)](https://github.com/tiwaria00172/AccountIQ)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)

---

## 2. Competition Information

- **Client Organization:** Creative Newtech Limited
- **Organizing Partner:** Entrepreneurship Cell, IIT Bombay
- **Selected Challenge:** **Problem Statement 1 (PS1)**
- **Problem Statement Title:** *"Beyond Distribution: Growing Wallet Share and Solution Selling Across the Customer Network"*

---

## 3. Overview

**AccountIQ** is an enterprise-grade customer intelligence and revenue expansion platform purpose-built for high-volume B2B technology distributors. Operating across fragmented customer portfolios, AccountIQ analyzes historical transaction patterns, detects unpenetrated whitespace across product divisions, synthesizes multi-product solution bundles, and routes high-probability cross-sell deals directly to the best-suited sales teams.

Unlike static reporting tools or external LLM wrappers, AccountIQ incorporates a **deterministic, local 6-factor hybrid recommendation and scoring engine**. It computes transparent confidence ratings ($0–100$), estimates commercial contract value, generates human-interpretable sales rationales, and governs an 8-stage opportunity pipeline from initial AI detection to closed revenue.

---

## 4. Problem Statement

National technology distributors like Creative Newtech represent premier global hardware and software brands across disparate business divisions (Enterprise Computing, Cloud & Data Center, Cybersecurity, Unified Communications, Consumer Tech, and Components). Despite possessing established distribution channels and tens of thousands of active B2B accounts, distributors face structural revenue leakage:

1. **Fragmented Customer Visibility:** Customer purchasing is siloed within individual product lines. An account purchasing high-end enterprise servers from one team often procures perimeter firewalls or cloud backup from third-party competitors simply because account executives lack unified whitespace intelligence.
2. **Missed Cross-Sell & Upsell Whitespace:** Sales representatives lack algorithmic guidance on which complementary products an account is primed to buy next based on purchase recency, compatibility graphs, and external business signals.
3. **Inability to Package Integrated Solutions:** Complex multi-division solutions (e.g., bundling hyperconverged compute + cloud DR + zero-trust endpoint protection) remain unbuilt because cross-division coordination is manual and ad-hoc.
4. **Disconnected Sales Ownership & Routing:** When a cross-sell opportunity is detected, manual assignment leads to disputes over territory, misaligned technical expertise, and neglected deals in overburdened rep queues.
5. **Lack of Controlled Pilot Measurement:** Leadership lacks commercial attribution models to quantify whether recommendation systems genuinely drive incremental margin, higher average order value (AOV), and customer retention over a 6-month deployment window.

---

## 5. Proposed Solution

AccountIQ addresses Problem Statement 1 through an integrated, closed-loop technology architecture:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ACCOUNTIQ CLOSED LOOP                           │
├─────────────────┬─────────────────┬──────────────────┬─────────────────┤
│ 1. CONSOLIDATE  │ 2. RECOMMEND    │ 3. DISPATCH      │ 4. MEASURE      │
│ Ingest orders,  │ 6-factor hybrid │ Automated sales  │ 8-stage pipeline│
│ interactions, & │ scoring & 5     │ routing by       │ & 6-month pilot │
│ business signals│ solution bundles│ territory & load │ commercial KPIs │
└─────────────────┴─────────────────┴──────────────────┴─────────────────┘
```

- **Consolidate Account Telemetry:** Harmonizes historical transactions, customer interactions (QBRs, support inquiries), and market signals (cloud migration, funding, office expansions) into a unified intelligence profile.
- **Synthesize High-Value Recommendations:** Deploys a transparent, local 6-factor hybrid recommendation engine that detects standalone cross-sell products, upsell upgrades, and 5 turnkey multi-division technology solution packages.
- **Intelligent Deterministic Routing:** Evaluates divisional specializations, territory proximity, and live rep workload capacity to assign each deal to the highest-scoring sales representative with complete audit logging.
- **Rep & Manager Governance:** Equips sales reps with an actionable workspace ("My Workspace") for one-click triage and follow-up logging, while providing sales managers with Kanban pipeline control, conversion velocity metrics, and a 6-month commercial pilot scorecard.

---

## 6. Key Features

Confirmed and operational features within the application:

- **Customer Intelligence Explorer (`/customers`):** Filter and search 150 enterprise customer accounts with real-time whitespace badges identifying unpenetrated technology divisions. Includes a slide-out deal drawer with invoice history and one-click recommendation triggers.
- **AI Opportunity Generation & Scoring (`/opportunities`):** Algorithmic discovery of 452 cross-sell, upsell, and bundled opportunities. Features interactive score filtering ($0–100$), transparent 6-factor score breakdowns, and human-interpretable sales rationales.
- **Integrated Solution Bundler:** Curates 5 turnkey enterprise technology packages combining products across multiple Creative Newtech divisions (e.g., Enterprise Infrastructure & Security, Hybrid Cloud Modernization, Smart Digital Workplace).
- **Intelligent Sales Routing (`/routing`):** Live workload dispatcher tracking rep capacity across 6 divisions. Automatically routes unassigned opportunities using a multi-factor ranking algorithm (division match, territory proximity, expertise, and workload balance).
- **Sales Representative Workspace (`/workspace`):** Personalized console for sales representatives to view assigned leads, review AI explanations, accept or decline deals with single-click actions, update lifecycle stages, and schedule customer follow-ups.
- **8-Stage Pipeline Kanban (`/pipeline`):** Interactive visual board governing opportunities across `Identified`, `Assigned`, `Accepted`, `In Progress`, `Proposal Sent`, `Negotiation`, `Won`, and `Lost`, with full note logging and audit history.
- **Executive Analytics Dashboard (`/analytics`):** Real-time commercial reporting featuring pipeline value breakdown, division quota attainment tracking, stage aging velocity, and customer segment win/loss attribution.
- **6-Month Pilot Performance Scorecard (`/pilot`):** Comprehensive commercial evaluation tracking 10 core KPIs (incremental revenue, win rate, ARR, cycle duration) across monthly trajectories, complete with an executive **Scale / Modify / Stop** decision gate.
- **Data Quality & Audit Monitor (`/settings`):** Live audit trail verifying normalization rules, resolved data quality anomalies, and one-click synthetic database regeneration.

---

## 7. Application Screenshots

The following screenshots capture the live AccountIQ interface running under the Neura editorial design system:

### 1. Executive Revenue & Customer Intelligence Overview
![Overview Dashboard](AccountIQ_Screenshots/01_Overview_Dashboard.png)
*High-level executive dashboard showcasing platform positioning, live dataset metrics (150+ customers, 35 products), active pipeline value (₹460.9M), won revenue (₹13.6M), divisional distribution charts, and deal mix breakdown.*

---

### 2. Customer Intelligence & Account Whitespace Explorer
![Customer Intelligence](AccountIQ_Screenshots/02_Customer_Intelligence.png)
*Searchable directory of 150 accounts categorized by segment and location, highlighting unpenetrated technology divisions and providing instant access to full purchase histories.*

---

### 3. AI-Powered Opportunity Generation & Scoring Workspace
![AI Opportunity Recommendations](AccountIQ_Screenshots/03_AI_Opportunity_Recommendations.png)
*Workspace displaying 452 algorithmic recommendations filtered by composite confidence score ($0–100$), featuring transparent factor breakdowns and human-interpretable sales rationales.*

---

### 4. Intelligent Sales Workload Dispatcher & Territory Routing
![Sales Routing](AccountIQ_Screenshots/04_Sales_Routing.png)
*Live capacity tracker across 12 sales representatives in 6 commercial divisions, showing current deal loads and automated candidate match scoring.*

---

### 5. Commercial Pipeline Analytics & Revenue Attribution
![Analytics Dashboard](AccountIQ_Screenshots/05_Analytics_Dashboard.png)
*Deep-dive commercial reporting illustrating total pipeline value by standalone vs. bundled solutions, divisional quota attainment, and stage duration aging.*

---

### 6. Six-Month Commercial Pilot Performance Scorecard
![Six-Month Pilot Performance](AccountIQ_Screenshots/06_Six_Month_Pilot_Performance.png)
*Commercial scorecard tracking 10 core pilot KPIs against baseline and target values, accompanied by monthly sparklines, phased rollout timeline, and an executive Scale/Stop decision gate.*

---

## 8. System Architecture

![System Architecture](AccountIQ_Architecture/AccountIQ_System_Architecture.png)

AccountIQ is engineered as a decoupled, multi-layer enterprise SaaS architecture:

1. **User Interface Layer (Frontend):** Modern Single Page Application built with **React 19**, **TypeScript**, and **Vite**, styled with **Tailwind CSS v4** using the Neura editorial design language (DM Serif Display typography, soft icy-blue `#F6F8FF` background, `#347EFF` electric blue accents). Visualizations are powered by **Recharts**.
2. **Application & API Gateway Layer (Backend):** High-performance **FastAPI** application managing REST endpoints under `/api`. Features lifespan database checks, CORS middleware, and unified static SPA hosting for single-container cloud deployment.
3. **Intelligence & Recommender Layer:** Local Python-based recommendation and routing service. Executes 6-factor composite scoring, whitespace matrix analysis, and solution package synthesis without requiring external paid API keys.
4. **Persistence & Data Layer:** Relational schema managed via **SQLAlchemy ORM** on a local **SQLite** database (`accountiq.db`), architected with standard foreign keys for direct migration to enterprise PostgreSQL.
5. **Commercial Value Layer:** Structured outputs including prioritized opportunity queues, automated sales dispatches, audit trail histories, and executive pilot metrics.

*The editable Mermaid diagram source is available at [`AccountIQ_Architecture/AccountIQ_System_Architecture.mmd`](AccountIQ_Architecture/AccountIQ_System_Architecture.mmd).*

---

## 9. Technology Stack

### Frontend:
- **Framework:** React 19.0 (with functional components & hooks)
- **Language:** TypeScript 5.7
- **Build Tool:** Vite 6.0
- **Styling:** Tailwind CSS v4 & custom Neura design token system
- **Typography:** Google Fonts (DM Serif Display & Inter / System Sans)
- **Visualizations:** Recharts 2.15
- **Icons:** Lucide React 0.475
- **Routing:** React Router DOM 7.2

### Backend:
- **Framework:** FastAPI 0.115
- **Runtime:** Python 3.11+ / Uvicorn ASGI Server
- **Data Validation:** Pydantic V2
- **ORM & Database:** SQLAlchemy 2.0 with SQLite 3 (PostgreSQL-ready schema)
- **Data Analysis:** Pandas 2.2 & NumPy 2.2
- **Machine Learning Baseline:** Scikit-learn 1.6

### Deployment & DevOps:
- **Containerization:** Multi-stage Dockerfile (Node 20 Alpine builder + Python 3.11 Slim server)
- **Cloud Hosting:** Render.com (Unified Web Service at `accountiq-o87t.onrender.com`)
- **Version Control:** Git & GitHub (`tiwaria00172/AccountIQ`)

---

## 10. Recommendation Methodology

The core intelligence engine operates locally without cloud API dependencies. For every customer-product pair, it computes a transparent **Composite Confidence Score ($S \in [0, 100]$)** across six weighted factors:

$$S = 0.25 \cdot F_{\text{compat}} + 0.20 \cdot F_{\text{ind}} + 0.20 \cdot F_{\text{hist}} + 0.15 \cdot F_{\text{peer}} + 0.10 \cdot F_{\text{sig}} + 0.10 \cdot F_{\text{bud}}$$

### Scoring Factor Breakdown:

| Factor | Weight | Scoring Logic & Derivation |
| :--- | :---: | :--- |
| **1. Product Compatibility ($F_{\text{compat}}$)** | **25%** | Evaluates overlap between customer's currently deployed hardware/software and the target product's compatibility graph ($70.0 + 10 \times \text{overlap}$, capped at $100$). |
| **2. Industry Relevance ($F_{\text{ind}}$)** | **20%** | Maps product category against preferred technology priorities for customer's vertical (BFSI, IT Services, Healthcare, Manufacturing). Scores range from $60.0$ to $100.0$. |
| **3. Purchase History Whitespace ($F_{\text{hist}}$)** | **20%** | Rewards cross-division whitespace penetration ($90.0$ for unowned categories vs. $75.0$ for repeat expansion). |
| **4. Similar Customer Co-occurrence ($F_{\text{peer}}$)** | **15%** | Calculates product adoption frequency among peer accounts within the same industry sector ($45.0 + 90 \times \text{peer\_ratio}$). |
| **5. Business Signals & Intent ($F_{\text{sig}}$)** | **10%** | Ingests market signals (cloud migrations, security audits, funding rounds, expansions) and customer interaction intent, awarding up to $95.0$. |
| **6. Budget Suitability ($F_{\text{bud}}$)** | **10%** | Evaluates deal price against customer's annual IT budget. High affordability ($\le 15\%$ budget) yields $95.0$, grading down to $45.0$ for high-ratio purchases. |

### Integrated Solution Bundles:
The engine pre-configures 5 multi-division bundles addressing common technology transformations:
1. **Enterprise Infrastructure & Security Package:** Combines Next-Gen Firewalls (`Cybersecurity`), Core Switches (`Enterprise Networking`), and Rack Servers (`Enterprise Computing`).
2. **Hybrid Cloud Modernization Suite:** Hyperconverged nodes + immutable cloud storage + live VM cluster licensing.
3. **Smart Digital Workplace Bundle:** Ruggedized laptops + 4K AI video bars + Microsoft 365 cloud seats + Wi-Fi 7 access points.
4. **Zero-Trust Perimeter Defense:** Next-Gen SSL firewalls + ZTNA remote gateways + cloud SIEM + CERT-In VAPT audit services.
5. **Branch Office in a Box:** SD-WAN appliances + PoE+ edge switching + enterprise Wi-Fi 7 + cloud PBX telephony.

---

## 11. Synthetic Datasets

All records used in AccountIQ have been exported into the [`AccountIQ_Dataset/`](AccountIQ_Dataset/) directory. Complete technical specifications and schema relationships are documented in [`AccountIQ_Dataset/DATASET_DOCUMENTATION.md`](AccountIQ_Dataset/DATASET_DOCUMENTATION.md).

### Dataset Inventory:

| File Name | Records | Description |
| :--- | :---: | :--- |
| [`customers.csv`](AccountIQ_Dataset/customers.csv) | 150 | Enterprise accounts across 6 industries and 6 Indian metropolitan regions. |
| [`products.csv`](AccountIQ_Dataset/products.csv) | 35 | Technology SKUs spanning hardware, software licenses, and recurring SaaS. |
| [`divisions.csv`](AccountIQ_Dataset/divisions.csv) | 6 | Commercial distributor business units with quarterly revenue targets. |
| [`sales_representatives.csv`](AccountIQ_Dataset/sales_representatives.csv) | 12 | Field and inside sales reps across divisions, regions, and quotas. |
| [`purchase_history.csv`](AccountIQ_Dataset/purchase_history.csv) | 1,474 | 24-month transactional invoice history. |
| [`customer_interactions.csv`](AccountIQ_Dataset/customer_interactions.csv) | 500 | Support escalations, QBRs, demos, and RFPs with sentiment and intent. |
| [`business_signals.csv`](AccountIQ_Dataset/business_signals.csv) | 150 | External intelligence signals (cloud migrations, funding rounds, office expansion). |
| [`opportunities.csv`](AccountIQ_Dataset/opportunities.csv) | 452 | Algorithmic cross-sell, upsell, and solution deals with composite scores. |
| [`sales_assignments.csv`](AccountIQ_Dataset/sales_assignments.csv) | 452 | Opportunity dispatch audit log detailing rep ownership and urgency. |
| [`opportunity_history.csv`](AccountIQ_Dataset/opportunity_history.csv) | 454 | Stage transition audit trail tracking deals across the 8 lifecycle stages. |

---

## 12. Sales Routing Methodology

Opportunities are routed deterministically via the `RoutingEngine` (`backend/app/services/routing.py`) using a multi-factor ranking algorithm:

$$R = 100.0 + \Delta_{\text{avail}} + \Delta_{\text{region}} + \Delta_{\text{expert}} - (4.0 \times N_{\text{active}})$$

- **Division Filter (Mandatory):** Only representatives belonging to the opportunity's primary division are evaluated. Reps marked `On Leave` are excluded.
- **Availability Adjustment ($\Delta_{\text{avail}}$):** Reps marked `Available` receive $+10.0$ points; reps marked `Busy` receive $-15.0$ points.
- **Regional Alignment ($\Delta_{\text{region}}$):** If the rep's territory matches the customer's region (e.g., Mumbai/Pune $\rightarrow$ West, Bengaluru/Chennai $\rightarrow$ South), $+35.0$ points are awarded.
- **Domain Expertise ($\Delta_{\text{expert}}$):** Keyword match between the rep's technical specialization and the product/solution adds $+25.0$ points.
- **Workload Balancing:** To prevent deal hoarding and ensure fast follow-up, a penalty of $4.0$ points is deducted for every currently active, unclosed opportunity assigned to the rep.

---

## 13. Six-Month Commercial Pilot Strategy

To validate commercial viability, AccountIQ implements a 6-month phased rollout framework evaluated across 10 commercial indicators:

### 10 Core Pilot Indicators:

| ID | Metric Name | Category | Baseline | Month 6 Target | Current (Simulated) | Unit |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **PILOT-01** | Incremental Cross-Sell Revenue | Revenue | ₹45.0L | ₹85.0L | ₹78.4L | Lakhs INR |
| **PILOT-02** | Upsell Revenue | Revenue | ₹35.0L | ₹65.0L | ₹58.2L | Lakhs INR |
| **PILOT-03** | Integrated Solution Revenue | Revenue | ₹18.0L | ₹60.0L | ₹52.8L | Lakhs INR |
| **PILOT-04** | Annual Recurring Revenue (ARR) | Revenue | ₹28.0L | ₹55.0L | ₹46.5L | Lakhs INR |
| **PILOT-05** | Revenue Per Customer Account | Efficiency | ₹6.8L | ₹11.5L | ₹9.7L | Lakhs INR |
| **PILOT-06** | Opportunity Acceptance Rate | Adoption | 32.0% | 65.0% | 58.5% | % |
| **PILOT-07** | Opportunity Win / Conversion Rate | Efficiency | 14.5% | 28.0% | 24.8% | % |
| **PILOT-08** | Average Sales Cycle Duration | Efficiency | 54.0 | 35.0 | 38.0 | Days |
| **PILOT-09** | Sales Rep Platform Adoption | Adoption | 25.0% | 85.0% | 81.0% | % |
| **PILOT-10** | Multi-Division Penetration | Expansion | 18.0% | 40.0% | 34.5% | % |

### Executive Decision Framework:
- **SCALE (Green):** $\ge 70\%$ of KPIs meet target, cross-sell conversion exceeds $22\%$, and rep adoption exceeds $75\%$. $\rightarrow$ *Roll out across all national commercial divisions.*
- **MODIFY (Amber):** Revenue targets met but rep adoption $< 60\%$ or cycle duration remains $> 45$ days. $\rightarrow$ *Recalibrate routing workload limits and conduct targeted enablement.*
- **STOP (Red):** Opportunity conversion below $15\%$ or cross-sell revenue increases by $< 15\%$. $\rightarrow$ *Halt expansion; re-evaluate data feeds and scoring criteria.*

---

## 14. Installation and Local Setup

### Prerequisites:
- Python 3.11 or higher
- Node.js 18+ (Node 20+ recommended) and npm
- Git

### 1. Clone Repository
```bash
git clone https://github.com/tiwaria00172/AccountIQ.git
cd AccountIQ
```

### 2. Backend Setup
```bash
# Navigate to backend and install dependencies
cd backend
pip install -r requirements.txt

# Seed database (creates accountiq.db and generates all 452 opportunities)
python seed.py

# Start FastAPI server on port 8000
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*Backend API will be running at `http://127.0.0.1:8000` with Swagger documentation at `http://127.0.0.1:8000/docs`.*

### 3. Frontend Setup (New Terminal)
```bash
# Navigate to frontend and install npm packages
cd frontend
npm install

# Start Vite development server
npm run dev -- --host 0.0.0.0 --port 5173
```
*Frontend interface will be live at `http://localhost:5173`.*

### 4. Single-Container Docker Execution
```bash
# Build and run unified container (both backend and frontend on port 8000)
docker build -t accountiq .
docker run -p 8000:8000 accountiq
```

---

## 15. Live Demonstration

The production application is deployed and accessible 24/7 on Render:

🌐 **Live URL:** [https://accountiq-o87t.onrender.com/dashboard](https://accountiq-o87t.onrender.com/dashboard)

*Health Check Endpoint:* [`https://accountiq-o87t.onrender.com/api/health`](https://accountiq-o87t.onrender.com/api/health)

---

## 16. Source Code

📂 **GitHub Repository:** [https://github.com/tiwaria00172/AccountIQ](https://github.com/tiwaria00172/AccountIQ)

---

## 17. Synthetic Data Disclaimer

> **DISCLAIMER:**  
> All customer profiles, employee records, purchase orders, customer interactions, sales opportunities, and financial metrics included in this repository and live demonstration are **synthetic data** generated exclusively for algorithm evaluation, software testing, and hackathon presentation purposes. They do **not** represent actual Creative Newtech Limited customer accounts, proprietary employee rosters, confidential commercial transactions, or audited company financial statements.

---

## 18. Limitations and Future Scope

### Current Prototype Capabilities:
- Local, deterministic 6-factor hybrid recommendation engine.
- 5 pre-configured multi-division solution bundle packages.
- Automated territory and workload-balancing sales routing engine.
- 8-stage interactive opportunity lifecycle management with note audit trails.
- Responsive Neura-styled desktop UI with Recharts visualizations.

### Planned Production Roadmap:
- **ERP / CRM Connectors:** Bi-directional webhooks and native connectors for SAP S/4HANA, Microsoft Dynamics 365, and Salesforce.
- **Enterprise PostgreSQL Migration:** Seamless migration from local SQLite to AWS RDS / Azure PostgreSQL with connection pooling.
- **LLM Synthesis Layer:** Integration of private, self-hosted LLMs (e.g., Llama 3 via Ollama) for drafting personalized email proposals tailored to customer QBR transcripts.
- **Real-Time Market Feeds:** Ingestion of live news and credit rating APIs (Dun & Bradstreet, RoC filings) to dynamically trigger business signals.

---

## 19. Team Information

- **Team Name:** [Team Name Placeholder]
- **Team Members:**
  - Abhishek Tiwari ([tiwariabhishek00172@gmail.com](mailto:tiwariabhishek00172@gmailcom)) — *Lead Full-Stack & AI Engineer*
  - [Team Member 2 Name] — *[Role Placeholder]*
  - [Team Member 3 Name] — *[Role Placeholder]*
  - [Team Member 4 Name] — *[Role Placeholder]*
- **Institution / Organization:** [Institution / University Name Placeholder]
- **Contact:** [Primary Contact Email / Phone Placeholder]
