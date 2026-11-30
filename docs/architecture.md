# AccountIQ — System Architecture & Design Specification
## AI-Powered B2B Cross-Sell & Solution Intelligence Platform

**Built for:** Creative Newtech Limited  
**Problem Statement 1:** *"Beyond Distribution: Growing wallet share and solution selling across the customer network."*

---

## 1. System Overview

AccountIQ is an enterprise B2B customer intelligence and opportunity dispatch platform. It bridges the gap between traditional transactional distribution and modern solutions-oriented cross-selling by consolidating customer ERP history, catalog compatibility, customer interactions, and business expansion signals into explainable sales recommendations.

```mermaid
flowchart TD
    subgraph Data Layer ["Data Ingestion & Consolidation Layer"]
        ERP["ERP Purchase History (1,500+ Orders)"]
        Catalog["Distributor Product Catalog (35 SKUs across 6 Divisions)"]
        CRM["Customer Signals & Interactions (500 Records)"]
        Clean["Data Standardization & Deduplication Pipeline"]
    end

    subgraph AI Engine ["AccountIQ Hybrid Intelligence Core"]
        Compat["Product Compatibility Graph Engine (25%)"]
        Industry["Customer Industry Affinity Matrix (20%)"]
        History["Whitespace & Purchase History Analysis (20%)"]
        Peers["Collaborative Peer Co-occurrence Patterns (15%)"]
        Signals["Active Expansion & Security Signal Matcher (10%)"]
        Budget["IT Budget Suitability Filter (10%)"]
        Packager["Cross-Division Solution Packager"]
    end

    subgraph Dispatch Layer ["Intelligent Sales Routing & Escalation"]
        Workload["Rep Workload Balancer"]
        Region["Geographical Proximity Engine"]
        Expertise["Domain Expertise Matcher"]
        Escalation["14-Day Overdue Lead Escalation"]
    end

    subgraph Presentation ["Role-Tailored SaaS Experience"]
        RepWork["Sales Rep Workspace (My Workspace)"]
        MgrDash["Sales Manager Routing & Analytics"]
        ExecDash["Executive Revenue & Pilot Governance"]
    end

    ERP --> Clean
    Catalog --> Clean
    CRM --> Clean
    Clean --> AI Engine
    
    Compat --> AI Engine
    Industry --> AI Engine
    History --> AI Engine
    Peers --> AI Engine
    Signals --> AI Engine
    Budget --> AI Engine
    
    AI Engine --> Packager
    Packager --> Dispatch Layer
    
    Dispatch Layer --> RepWork
    Dispatch Layer --> MgrDash
    Dispatch Layer --> ExecDash
```

---

## 2. Component Architecture

### A. Frontend Architecture (React + Vite + TypeScript)

The client application is built with a decoupled Single Page Application (SPA) architecture utilizing modern React 19, TypeScript, and Tailwind CSS:

- **State Management & Role Context:** `src/context/RoleContext.tsx` handles demo persona switching between *Sales Representative*, *Sales Manager*, and *System Administrator*, along with system-wide toast notifications.
- **Service Layer:** `src/services/api.ts` abstracts REST API communication with strict typing and centralized error handling.
- **Component Hierarchy:**
  - Layout: `src/layouts/AppLayout.tsx` providing persistent enterprise navigation, role selector, real-time trigger for AI model re-runs, and system notices.
  - Page Modules:
    - `/dashboard`: Executive high-level KPI cards, revenue trends, division breakdown, top categories.
    - `/customers`: Searchable table with industry/segment filters and slide-over account drawer with whitespace gap analysis.
    - `/opportunities`: AI opportunity cards with 6-factor score radar and detailed explainability modal.
    - `/opportunities/manage`: Kanban pipeline (Detected -> Won/Lost) with audit logs, note tracking, and loss reasons.
    - `/routing`: Automated workload-balanced dispatch dashboard with manual override capabilities.
    - `/my-work`: Focused action workspace for sales reps with one-click accept/reject and follow-up scheduler.
    - `/analytics`: Division quota attainment, opportunity velocity, and pipeline aging metrics.
    - `/pilot`: Dedicated 6-month pilot governance scorecard with 10 KPIs and scale/stop criteria.
    - `/settings`: Data quality audit trail (deduplication, imputation) and synthetic database reseed tool.

---

### B. Backend Architecture (FastAPI + SQLAlchemy)

The backend provides a high-performance RESTful API designed with clean separation of concerns:

- `backend/app/main.py`: ASGI application lifecycle, CORS configuration, and automatic initialization on boot.
- `backend/app/api/endpoints.py`: REST endpoints covering all 8 functional modules with Swagger UI auto-documentation (`/docs`).
- `backend/app/database/session.py`: Database engine and connection pooling. Configured for SQLite with clean PostgreSQL-ready schema declarations.
- `backend/app/models/entities.py`: Declarative SQLAlchemy ORM models with explicit foreign key relationships and cascade rules.
- `backend/app/schemas/schemas.py`: Pydantic V2 models for incoming request validation and serialized output schemas.
- `backend/app/ai/recommender.py`: Hybrid recommendation engine computing composite scores, component bundling, and natural-language justifications.
- `backend/app/services/routing.py`: Multi-factor deterministic sales opportunity routing engine.
- `backend/app/services/opportunity_service.py`: Lifecycle state machine managing valid transitions, history audit logs, and won revenue attribution.

---

## 3. Database Schema

The database schema models a complete enterprise B2B distributor workflow:

```mermaid
erDiagram
    DIVISIONS ||--o{ SALES_REPRESENTATIVES : employs
    DIVISIONS ||--o{ PRODUCTS : categorizes
    DIVISIONS ||--o{ OPPORTUNITIES : owns
    SALES_REPRESENTATIVES ||--o{ CUSTOMERS : manages
    SALES_REPRESENTATIVES ||--o{ OPPORTUNITIES : assigned_to
    CUSTOMERS ||--o{ PURCHASES : places
    CUSTOMERS ||--o{ CUSTOMER_INTERACTIONS : logs
    CUSTOMERS ||--o{ BUSINESS_SIGNALS : detects
    CUSTOMERS ||--o{ OPPORTUNITIES : targeted_by
    PRODUCTS ||--o{ PURCHASES : ordered_in
    PRODUCTS ||--o{ OPPORTUNITIES : recommends
    OPPORTUNITIES ||--o{ OPPORTUNITY_NOTES : contains
    OPPORTUNITIES ||--o{ OPPORTUNITY_HISTORY : audits

    CUSTOMERS {
        string id PK
        string company_name
        string industry
        string location
        string company_size
        int employee_count
        float annual_it_budget
        string customer_segment
        string assigned_rep_id FK
        string assigned_division_id FK
        float total_historical_spend
        date last_purchase_date
        int purchase_count
        string relationship_status
        string credit_rating
    }

    PRODUCTS {
        string id PK
        string name
        string category
        string division_id FK
        float unit_price
        text compatible_products
        string revenue_type
        float margin_pct
    }

    OPPORTUNITIES {
        string id PK
        string customer_id FK
        string recommendation_type
        string product_id FK
        string solution_name
        text solution_components
        float estimated_value
        float confidence_score
        float conversion_probability
        string priority
        string assigned_division_id FK
        string assigned_rep_id FK
        string status
        text score_breakdown
        text explanation
        date expected_closing_date
        date next_follow_up_date
    }
```

---

## 4. Sales Routing Algorithm

Routing is calculated deterministically across 5 dimensions:
1. **Division Alignment:** Product/solution primary division must match rep division.
2. **Availability Filtering:** Sales reps with status `"On Leave"` are excluded; `"Available"` reps receive a +10 bonus; `"Busy"` reps receive a -15 penalty.
3. **Regional Proximity:** Matches the customer's metropolitan area with the salesperson's operational zone (+35 points).
4. **Domain Expertise:** Keyword overlap between rep specialization and product category (+25 points).
5. **Workload Balancing:** Proportional penalty of 4 points per currently active opportunity to ensure balanced team distribution.

$$\text{Routing Score} = 100 + \text{RegionalBonus} + \text{ExpertiseBonus} + \text{AvailabilityMod} - (4 \times \text{ActiveOpportunities})$$
