# AccountIQ Synthetic Demonstration Dataset Documentation

**Project:** AccountIQ – AI-Powered B2B Cross-Sell & Solution Intelligence Platform  
**Client Context:** Creative Newtech Limited  
**Hackathon:** Creative Newtech Limited × E-Cell, IIT Bombay  
**Selected Problem Statement:** Problem Statement 1 – Beyond Distribution: Growing Wallet Share and Solution Selling Across the Customer Network  

---

## 1. Dataset Purpose & Executive Summary

The AccountIQ synthetic dataset simulates the commercial environment of a high-growth technology distributor operating across diverse business verticals (Enterprise IT, Cloud & Infrastructure, Cybersecurity, Audio/Visual & UC, Consumer Tech, and Component Distribution). 

The dataset provides a realistic benchmark for:
1. Identifying customer whitespace across commercial product divisions.
2. Generating 6-factor hybrid cross-sell and solution bundle recommendations.
3. Modeling automated workload-aware, region-specific sales routing.
4. Tracking an 8-stage opportunity pipeline from initial generation through revenue conversion.
5. Measuring simulated commercial impact over a 6-month pilot rollout.

---

## 2. Synthetic Data Disclaimer

> **IMPORTANT NOTICE:**  
> All customer, employee, purchase, interaction, opportunity, and financial records included in this hackathon demonstration are synthetic data. They are not actual Creative Newtech customer records, employee records, transactions, or audited financial results. All company names, personal names, email addresses, and monetary figures were algorithmically generated for software testing, algorithm validation, and interface demonstration purposes.

---

## 3. Dataset Summary & Record Counts

| Dataset Filename | Source Table / Derivation | Record Count | Number of Columns | Description |
| :--- | :--- | :---: | :---: | :--- |
| `customers.csv` | `customers` | 150 | 16 | Comprehensive profile of distributor accounts (enterprise, mid-market, SMB, systems integrators). |
| `products.csv` | `products` | 35 | 11 | Catalog of distributed technology hardware, software, licenses, and cloud solutions. |
| `divisions.csv` | `divisions` | 6 | 5 | Commercial business divisions with target quarterly revenue quotas. |
| `sales_representatives.csv` | `sales_representatives` | 12 | 10 | Field and inside sales reps across divisions, regions, and technical specializations. |
| `purchase_history.csv` | `purchases` | 1,474 | 9 | Transactional purchase records spanning 24 months of order history. |
| `customer_interactions.csv` | `customer_interactions` | 500 | 7 | Qualitative interactions (support calls, executive reviews, QBRs, RFPs) with sentiment and intent. |
| `business_signals.csv` | `business_signals` | 150 | 7 | High-impact buying signals (cloud migration, office expansion, funding rounds, security audits). |
| `opportunities.csv` | `opportunities` | 452 | 22 | AI-detected cross-sell, upsell, and integrated solution deals with 6-factor confidence scores. |
| `sales_assignments.csv` | Derived / Routed Opportunities | 452 | 13 | Audit trail of opportunity ownership assignments dispatched to sales representatives. |
| `opportunity_history.csv` | `opportunity_history` | 454 | 7 | Lifecycle transition log tracking status changes across the 8-stage pipeline. |

---

## 4. Entity Relationships & Schema Architecture

```
[divisions] 1 ────< [sales_representatives]
    │                        │
    │ 1                      │ 1 (account owner)
    │                        │
    v *                      v *
[products]              [customers] 1 ────< [purchases] >──── * [products]
    │                        │
    │                        ├────< [customer_interactions]
    │                        │
    │                        ├────< [business_signals]
    │                        │
    └────────────────────────┼────< [opportunities] 1 ────< [opportunity_history]
                             │           │
                             │           v 1
                             └──────< [sales_assignments]
```

### Key Foreign Key Mappings:
- `customers.assigned_rep_id` $\rightarrow$ `sales_representatives.id`
- `customers.assigned_division_id` $\rightarrow$ `divisions.id`
- `products.division_id` $\rightarrow$ `divisions.id`
- `purchases.customer_id` $\rightarrow$ `customers.id`
- `purchases.product_id` $\rightarrow$ `products.id`
- `customer_interactions.customer_id` $\rightarrow$ `customers.id`
- `business_signals.customer_id` $\rightarrow$ `customers.id`
- `opportunities.customer_id` $\rightarrow$ `customers.id`
- `opportunities.product_id` $\rightarrow$ `products.id` (nullable for multi-product solution bundles)
- `opportunities.assigned_rep_id` $\rightarrow$ `sales_representatives.id`
- `opportunities.assigned_division_id` $\rightarrow$ `divisions.id`
- `opportunity_history.opportunity_id` $\rightarrow$ `opportunities.id`

---

## 5. File-by-File Column Descriptions

### 1. `customers.csv` (150 rows)
- `id`: Integer primary key (1–150).
- `company_name`: Synthetic enterprise/reseller trade name.
- `industry`: Sector (Information Technology, BFSI, Healthcare, Manufacturing, Retail & E-Commerce, Education).
- `location`: Primary operating city (Mumbai, Bengaluru, Delhi NCR, Pune, Hyderabad, Chennai).
- `company_size`: Tier (Enterprise, Mid-Market, SMB, Reseller/SI).
- `employee_count`: Headcount (50 to 5,000+).
- `annual_it_budget`: Estimated annual technology budget (₹1.2M to ₹25.0M).
- `customer_segment`: Commercial classification (Tier 1 Strategic, Tier 2 Growth, Tier 3 Emerging).
- `assigned_rep_id`: Foreign key to `sales_representatives.id`.
- `assigned_division_id`: Foreign key to primary relationship division.
- `total_historical_spend`: Cumulative gross revenue billed through the distributor (₹).
- `last_purchase_date`: ISO 8601 timestamp of most recent invoice.
- `purchase_count`: Total number of historical purchase transactions.
- `relationship_status`: Customer health flag (`Active`, `At-Risk`, `New`, `Dormant`).
- `credit_rating`: Trade credit appraisal (`AAA`, `AA`, `A`, `BBB`).
- `created_at`: Account onboarding timestamp.

### 2. `products.csv` (35 rows)
- `id`: Integer primary key (1–35).
- `name`: Product SKU and model name.
- `category`: Technology family (Networking, Cloud Storage, Unified Communications, Endpoint Security, Computing, Server Hardware).
- `division_id`: Foreign key to `divisions.id`.
- `unit_price`: Standard wholesale price per unit (₹).
- `description`: Technical specifications and commercial value proposition.
- `compatible_products`: JSON-encoded array of compatible or co-purchased product IDs.
- `revenue_type`: Monetization model (`Hardware`, `Software License`, `SaaS Recurring`, `Professional Services`).
- `recurring_annual_value`: Annual recurring renewal value (if applicable, ₹).
- `target_industries`: JSON-encoded target vertical tags.
- `margin_pct`: Commercial distributor gross margin percentage (8.5% to 28.0%).

### 3. `divisions.csv` (6 rows)
- `id`: Integer primary key (1–6).
- `name`: Business unit name (Enterprise Networking, Cloud & Infrastructure, Cybersecurity Solutions, Audio/Visual & UC, Consumer Tech, Component Distribution).
- `code`: Abbreviation (`NET`, `CLD`, `SEC`, `AV`, `CON`, `CMP`).
- `description`: Scope of technologies distributed.
- `target_quarterly_revenue`: Target quarterly divisional quota (₹).

### 4. `sales_representatives.csv` (12 rows)
- `id`: Integer primary key (1–12).
- `name`: Salesperson full name.
- `email`: Corporate email address (`@creativenewtech.demo`).
- `division_id`: Primary specialized division.
- `expertise`: Comma-separated domain expertise keywords.
- `region`: Assigned geographical territory (West, South, North, East).
- `active_opportunity_count`: Live workload count of unclosed deals.
- `quota_target`: Assigned quarterly sales quota (₹).
- `won_revenue`: Current closed-won revenue towards quota (₹).
- `availability_status`: Availability flag (`Available`, `At Capacity`, `On Leave`).

### 5. `purchase_history.csv` (1,474 rows)
- `id`: Integer primary key (1–1474).
- `customer_id`: Foreign key to `customers.id`.
- `product_id`: Foreign key to `products.id`.
- `purchase_date`: Timestamp of order placement.
- `quantity`: Quantity of units ordered.
- `unit_price`: Billed price per unit (₹).
- `total_value`: Gross transaction value (`quantity * unit_price`).
- `invoice_number`: Unique commercial invoice number (`INV-XXXX-XXXX`).
- `status`: Fulfillment status (`Delivered`, `Paid`, `Returned`).

### 6. `customer_interactions.csv` (500 rows)
- `id`: Integer primary key (1–500).
- `customer_id`: Foreign key to `customers.id`.
- `interaction_type`: Channel (`Quarterly Business Review`, `Support Escalation`, `Product Inquiry`, `Executive Meeting`, `Technical Demo`).
- `date`: Interaction date.
- `description`: Summary of customer dialogue and technical inquiries.
- `detected_intent`: Algorithmic intent tag (`Expansion`, `Cost Optimization`, `Security Compliance`, `Hardware Refresh`).
- `sentiment`: Sentiment polarity (`Positive`, `Neutral`, `Urgent`, `Cautious`).

### 7. `business_signals.csv` (150 rows)
- `id`: Integer primary key (1–150).
- `customer_id`: Foreign key to `customers.id`.
- `signal_type`: Business event (`Office Expansion`, `Cloud Migration Announcement`, `New Security Compliance Mandate`, `Series B Funding Round`, `Executive Leadership Change`).
- `description`: Factual business event summary.
- `date_detected`: Date detected by market intelligence feed.
- `confidence`: Signal reliability coefficient (0.60 to 0.98).
- `status`: Signal state (`Active`, `Actioned`, `Expired`).

### 8. `opportunities.csv` (452 rows)
- `id`: Integer primary key (1–452).
- `customer_id`: Foreign key to `customers.id`.
- `recommendation_type`: Classification (`Cross-Sell`, `Upsell`, `Integrated Solution Bundle`).
- `product_id`: Foreign key to primary recommended product (nullable for bundles).
- `solution_name`: Name of bundled package (e.g., "Smart Office & Hybrid Work Infrastructure").
- `solution_components`: JSON array of included product IDs and quantities.
- `estimated_value`: Deal gross value (₹).
- `confidence_score`: 6-factor composite score ($0–100$).
- `conversion_probability`: Estimated win probability ($0.05–0.95$).
- `priority`: Commercial urgency (`Critical`, `High`, `Medium`, `Low`).
- `assigned_division_id`: Foreign key to assigned division.
- `assigned_rep_id`: Foreign key to assigned salesperson.
- `supporting_division_ids`: JSON array of secondary divisions collaborating on the deal.
- `status`: 8-stage pipeline state (`Identified`, `Assigned`, `Accepted`, `In Progress`, `Proposal Sent`, `Negotiation`, `Won`, `Lost`).
- `score_breakdown`: JSON object detailing weights and scores for the 6 scoring factors.
- `explanation`: Human-interpretable rationale generated by the AI engine.
- `supporting_signals`: JSON array linking triggering business signals and past purchases.
- `created_at`: Generation timestamp.
- `last_updated_at`: Most recent status change timestamp.
- `expected_closing_date`: Projected closure deadline.
- `next_follow_up_date`: Scheduled salesperson action date.
- `loss_reason`: Reason code if marked `Lost` (null otherwise).

### 9. `sales_assignments.csv` (452 rows)
- `assignment_id`: Identifier identical to the opportunity ID.
- `opportunity_id`: Foreign key to `opportunities.id`.
- `customer_id`: Foreign key to `customers.id`.
- `customer_name`: Company name for quick inspection.
- `assigned_rep_id`: Foreign key to `sales_representatives.id`.
- `assigned_rep_name`: Assigned salesperson name.
- `assigned_division_id`: Foreign key to `divisions.id`.
- `division_name`: Division name.
- `recommendation_type`: Type of recommendation assigned.
- `priority`: Urgency level (`Critical`, `High`, `Medium`, `Low`).
- `opportunity_status`: Current lifecycle state.
- `estimated_value`: Projected deal value (₹).
- `assigned_at`: Timestamp of dispatch.

### 10. `opportunity_history.csv` (454 rows)
- `id`: Integer primary key (1–454).
- `opportunity_id`: Foreign key to `opportunities.id`.
- `from_status`: Origin lifecycle stage.
- `to_status`: Destination lifecycle stage.
- `changed_by`: User or system actor (`AI Recommender`, `Sales Routing Engine`, `Rajesh Verma`, `Priya Sharma`).
- `change_reason`: Audit rationale for stage transition.
- `timestamp`: Transition timestamp.

---

## 6. How to Load and Query the Datasets

### Using Python & Pandas:
```python
import pandas as pd

# Load datasets
customers_df = pd.read_csv("AccountIQ_Dataset/customers.csv")
opportunities_df = pd.read_csv("AccountIQ_Dataset/opportunities.csv")
sales_reps_df = pd.read_csv("AccountIQ_Dataset/sales_representatives.csv")

# Identify top cross-sell opportunities by value
top_deals = opportunities_df[opportunities_df["recommendation_type"] == "Cross-Sell"] \
    .sort_values(by="estimated_value", ascending=False) \
    .head(10)

print(top_deals[["id", "customer_id", "estimated_value", "confidence_score", "status"]])
```

### Direct SQLite Ingestion:
The SQLite database at `backend/accountiq.db` can be regenerated at any time by executing:
```bash
python backend/seed.py
```
This script rebuilds all relational tables, populates synthetic purchase histories, and runs the recommendation engine to generate all 452 opportunities.
