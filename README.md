# AccountIQ
### AI-Powered B2B Cross-Sell & Solution Intelligence Platform
**Developed for:** Creative Newtech Limited  
**Hackathon Challenge:** Problem Statement 1 — *"Beyond Distribution: Growing wallet share and solution selling across the customer network."*

---

> [!IMPORTANT]
> **Synthetic Data & Demonstration Disclaimer:**  
> This platform runs entirely on realistic synthetic demonstration data (150 enterprise customer accounts, 35 distributor products, 6 divisions, 12 sales representatives, 1,474 purchase records, 500 customer interactions, and 150 business signals). It is designed to prove architectural and algorithmic feasibility. It does not contain actual confidential data or proprietary records of Creative Newtech Limited or its clients.

---

## 1. Executive Summary & Problem Context

Traditional technology distribution models operate reactively on single-SKU commodity fulfillment: clients place purchase orders for specific servers or switches, and distributors process them with thin single-digit margins. 

**Creative Newtech's Problem Statement 1 asks:**  
*How can an enterprise technology distributor transform from order fulfillment to proactive solution selling, growing wallet share across existing customer accounts by recommending what they need before they ask for it?*

### The Solution: AccountIQ

**AccountIQ** is an end-to-end B2B revenue intelligence and opportunity dispatch platform. It:
1. **Consolidates Disparate Signals:** Unifies ERP order history, catalog compatibility matrices, customer support reviews, and qualitative business expansion signals.
2. **Detects High-Margin Cross-Sells & Bundles:** Leverages a local hybrid recommendation engine to suggest individual whitespace products and pre-integrated multi-division packages (e.g. *Enterprise Infrastructure & Security Suite*, *Zero-Trust Perimeter Defense*).
3. **Explains Every Recommendation:** Demystifies AI suggestions with a transparent 6-factor scoring breakdown (Compatibility, Industry Affinity, Whitespace History, Peer Patterns, Business Signals, Budget Fit).
4. **Intelligently Routes to Field Reps:** Automatically dispatches leads to the optimal salesperson using regional proximity, domain expertise, and workload balancing.
5. **Tracks the Entire Opportunity Lifecycle:** Enables sales teams to advance leads through 8 stages (Detected -> Won/Lost) with audit history and follow-up scheduling.
6. **Proves Business Impact:** Governed by a quantitative 6-Month Pilot Scorecard with 10 core KPIs and a structured Scale/Modify/Stop decision framework.

---

## 2. Technology Stack

| Layer | Technologies Used | Justification |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, React Router 7 | Lightning-fast enterprise SPA, clean Inter typography, responsive visualizations, zero-lag client performance. |
| **Backend** | Python 3.12, FastAPI, Pydantic V2, SQLAlchemy 2.0, Pandas, Scikit-learn, NumPy | High-throughput asynchronous REST API, strict request/response data contracts, auto-generated Swagger UI. |
| **Database** | SQLite (with PostgreSQL-ready relational modeling) | Instant local zero-configuration execution; easily migrated to PostgreSQL in production. |
| **AI / ML Engine** | Hybrid Graph & Co-occurrence Recommender | 100% local execution; zero dependencies on paid external LLM APIs; reproducible deterministic scoring. |

---

## 3. Five-Pillar Architectural Alignment

| PS1 Hackathon Requirement | AccountIQ Implementation | Module Route |
|---|---|---|
| **1. Model the Data** | Consolidated 150 B2B accounts, 35 SKUs across 6 divisions, 1,474 historical orders, 500 interactions, and 150 business signals. Data cleaning audit trail with deduplication and missing-budget imputation. | `/customers`, `/settings` |
| **2. Detect Opportunity** | Local hybrid recommendation engine generating product-level whitespace cross-sells and 5 turnkey multi-division integrated solution packages with transparent 6-factor score breakdowns. | `/opportunities` |
| **3. Capture & Route to Action** | Deterministic workload-balanced dispatch engine matching region, expertise, and availability. Multi-division support teams for complex bundles and 14-day escalation tracking. | `/routing` |
| **4. Build a Working Prototype** | Full-fledged role-tailored SaaS experience with Kanban pipeline management, Sales Rep personal workspace, and Manager analytics. | `/opportunities/manage`, `/my-work`, `/dashboard` |
| **5. Prove It Works** | Comprehensive 6-month pilot measurement framework tracking 10 quantitative KPIs, sparkline trends, phased timeline, and a formal Scale/Stop decision gate. | `/pilot`, `/analytics` |

---

## 4. Quick Start & Execution Guide

### Prerequisites
- Python 3.10+ (Python 3.12 verified)
- Node.js 18+ (Node.js v24.19.0 verified) & npm

---

### Step 1: Start the FastAPI Backend

Open a terminal at the project root (`d:\E_SUMMIT`):

```bash
# Optional: create and activate virtual environment
# python -m venv venv
# .\venv\Scripts\Activate.ps1

# Install backend dependencies (if not already installed)
pip install -r backend/requirements.txt

# Run synthetic data seeder (initializes database & CSV exports)
python backend/seed.py

# Start FastAPI backend server
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend server will start at: **`http://127.0.0.1:8000`**  
Interactive Swagger API Documentation: **`http://127.0.0.1:8000/docs`**

---

### Step 2: Start the React Frontend

Open a second terminal at the project root (`d:\E_SUMMIT`):

```bash
cd frontend

# Install frontend packages (if not already installed)
npm install

# Start Vite development server
npm run dev
```

The frontend application will start at: **`http://localhost:5173`**

---

## 5. Demo Persona & Role Switching Instructions

AccountIQ features a built-in **Demo Persona Switcher** located on the top navigation bar. Click the persona badge in the top-right corner to test the platform from any user's perspective:

1. **Sales Representative Persona (e.g. Vikram Malhotra, Enterprise Computing):**
   - Navigate to **"My Workspace"** (`/my-work`).
   - View assigned customer leads, high-priority cross-sells, and follow-ups due this week.
   - Click **"Accept"** or **"Decline"** on newly detected recommendations.
   - Log customer interaction notes and advance deals to "Won".
2. **Sales Manager Persona (Rajesh Singhania, Head of Enterprise Sales):**
   - Navigate to **"Sales Routing"** (`/routing`).
   - Inspect team utilization across all 12 sales reps and 6 divisions.
   - Review the unassigned queue and click **"Calculate & Route"** to see multi-factor candidate scoring.
   - Click **"Auto-Route All Pending"** to let the engine balance workload automatically.
   - Review **"Sales Analytics"** (`/analytics`) for division quota attainment and aging analysis.
3. **System Administrator Persona (Anita Roy, Chief Technology Officer):**
   - Navigate to **"Data & Quality"** (`/settings`).
   - Review the automated cleaning audit trail (deduplicated companies, imputed missing IT budgets).
   - Click **"Reset & Reseed Database"** to restore clean baseline synthetic datasets.
   - Click **"Regenerate AI"** in the top header to run real-time scoring across all accounts.

---

## 6. Project Directory Structure

```
accountiq/
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   └── recommender.py          # Hybrid 6-factor recommendation & solution packager
│   │   ├── api/
│   │   │   └── endpoints.py            # Complete RESTful endpoints across all 8 modules
│   │   ├── database/
│   │   │   └── session.py              # SQLAlchemy engine, session maker, SQLite binding
│   │   ├── models/
│   │   │   └── entities.py             # Relational ORM models (Customers, SKUs, Opportunities, History)
│   │   ├── schemas/
│   │   │   └── schemas.py              # Pydantic V2 validation and serialization schemas
│   │   ├── services/
│   │   │   ├── routing.py              # Intelligent multi-factor sales routing engine
│   │   │   └── opportunity_service.py  # Opportunity state machine and audit logger
│   │   └── main.py                     # FastAPI application entry point with CORS and lifespan
│   ├── requirements.txt                # Python package dependencies
│   ├── seed.py                         # Comprehensive synthetic data generator
│   └── test_api.py                     # Automated backend API test suite
│
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── RoleContext.tsx         # Persona switcher state and toast notification provider
│   │   ├── layouts/
│   │   │   └── AppLayout.tsx           # Enterprise sidebar layout, branding, AI trigger button
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx           # Module 1: Executive KPI overview & trends
│   │   │   ├── Customers.tsx           # Module 2: Customer intelligence & whitespace gap drawer
│   │   │   ├── Opportunities.tsx       # Module 3: AI Opportunity detection & transparent score breakdown
│   │   │   ├── OpportunityManagement.tsx # Module 4: Kanban & table pipeline management
│   │   │   ├── SalesRouting.tsx        # Module 5: Sales team workload & dispatch engine
│   │   │   ├── MyWorkspace.tsx         # Module 6: Sales rep workspace, one-click accept & notes
│   │   │   ├── Analytics.tsx           # Module 7: Manager revenue analytics & division attainment
│   │   │   ├── PilotPerformance.tsx   # Module 8: Six-Month Pilot scorecard & decision framework
│   │   │   └── Settings.tsx            # Data quality anomaly report & database reseed
│   │   ├── services/
│   │   │   └── api.ts                  # Centralized typed API service
│   │   ├── types/
│   │   │   └── index.ts                # TypeScript data interfaces
│   │   ├── App.tsx                     # React Router 7 route definitions
│   │   ├── index.css                   # Tailwind CSS styling and theme
│   │   └── main.tsx                    # React client entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts                  # Vite config with API proxy to port 8000
│
├── data/                               # Exported CSV datasets
│   ├── customers.csv                   # 150 enterprise customer records
│   ├── products.csv                    # 35 products across 6 distributor divisions
│   ├── purchases.csv                   # ~1,500 historical transaction records
│   ├── interactions.csv                # 500 logged customer interactions & detected intents
│   ├── business_signals.csv            # 150 expansion & security signals
│   └── pilot_metrics.csv               # 10 quantitative pilot performance KPIs
│
├── docs/                               # Comprehensive Hackathon Evaluation Documentation
│   ├── architecture.md                 # System architecture, frontend/backend design, ERD diagrams
│   ├── recommendation_methodology.md   # Mathematical scoring formulas, weights, and solution bundling
│   └── pilot_plan.md                   # 6-month pilot rollout, attribution methodology & gating criteria
│
└── README.md                           # Master project documentation
```

---

## 7. Automated Test Results

The backend API suite was verified using `backend/test_api.py`:

```
Testing AccountIQ FastAPI Endpoints...
✓ Health Check: AccountIQ - B2B Cross-Sell & Solution Intelligence Platform
✓ Demo Roles (3 roles loaded)
✓ Dashboard Summary: 150 customers, 435 active opps, pipeline value: INR 460,008,000.00
✓ Customer List: 5 sample customers returned. Top: Indus Financial Services
✓ Customer Detail for CUST-1020: 25 purchases, 1 signals, 3 opportunities
✓ Opportunities List: 5 opportunities returned. Top confidence: 94.0% (High)
✓ Sales Team Workload: 12 sales representatives tracked
✓ Pilot Performance Metrics: 10 KPIs tracked
✓ Pilot Timeline: 6 phases, Decision Framework: SCALE

ALL BACKEND API TESTS PASSED SUCCESSFULLY! 🚀
```

Frontend production compilation verified with zero warnings:
```
✓ 2800 modules transformed.
dist/index.html                   0.45 kB
dist/assets/index-D6r4Bwhl.css   46.32 kB
dist/assets/index-CzDxvkcw.js   889.68 kB
✓ built in 1.19s
```

---

## 8. License & Acknowledgments

Built specifically for the Creative Newtech Hackathon (Problem Statement 1).  
Designed and engineered as a full-stack, enterprise-grade, explainable customer intelligence prototype.
