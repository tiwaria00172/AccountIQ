from datetime import datetime, date
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

# ----------------- Base / Shared -----------------
class DivisionBase(BaseModel):
    id: str
    name: str
    code: str
    description: Optional[str] = None
    target_quarterly_revenue: float = 10000000.0

class DivisionOut(DivisionBase):
    sales_rep_count: Optional[int] = 0
    product_count: Optional[int] = 0
    active_opp_count: Optional[int] = 0
    won_revenue: Optional[float] = 0.0

    class Config:
        from_attributes = True

# ----------------- Sales Rep -----------------
class SalesRepBase(BaseModel):
    id: str
    name: str
    email: str
    division_id: str
    expertise: str
    region: str
    active_opportunity_count: int = 0
    quota_target: float = 5000000.0
    won_revenue: float = 0.0
    availability_status: str = "Available"

class SalesRepOut(SalesRepBase):
    division_name: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Product -----------------
class ProductBase(BaseModel):
    id: str
    name: str
    category: str
    division_id: str
    unit_price: float
    description: Optional[str] = None
    compatible_products: Optional[str] = "[]"
    revenue_type: str = "One-time"
    recurring_annual_value: float = 0.0
    target_industries: Optional[str] = "[]"
    margin_pct: float = 18.5

class ProductOut(ProductBase):
    division_name: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Purchase -----------------
class PurchaseBase(BaseModel):
    id: str
    customer_id: str
    product_id: str
    purchase_date: date
    quantity: int = 1
    unit_price: float
    total_value: float
    invoice_number: Optional[str] = None
    status: str = "Completed"

class PurchaseOut(PurchaseBase):
    product_name: Optional[str] = None
    product_category: Optional[str] = None
    division_name: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Interactions & Signals -----------------
class CustomerInteractionBase(BaseModel):
    id: str
    customer_id: str
    interaction_type: str
    date: date
    description: str
    detected_intent: Optional[str] = None
    sentiment: str = "Neutral"

class CustomerInteractionOut(CustomerInteractionBase):
    class Config:
        from_attributes = True

class BusinessSignalBase(BaseModel):
    id: str
    customer_id: str
    signal_type: str
    description: str
    date_detected: date
    confidence: float = 0.85
    status: str = "Active"

class BusinessSignalOut(BusinessSignalBase):
    class Config:
        from_attributes = True

# ----------------- Customer -----------------
class CustomerBase(BaseModel):
    id: str
    company_name: str
    industry: str
    location: str
    company_size: str
    employee_count: int = 100
    annual_it_budget: float = 5000000.0
    customer_segment: str = "Growth Tier 2"
    assigned_rep_id: Optional[str] = None
    assigned_division_id: Optional[str] = None
    total_historical_spend: float = 0.0
    last_purchase_date: Optional[date] = None
    purchase_count: int = 0
    relationship_status: str = "Active"
    credit_rating: str = "A"

class CustomerOut(CustomerBase):
    assigned_rep_name: Optional[str] = None
    assigned_division_name: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CustomerDetailOut(CustomerOut):
    purchases: List[PurchaseOut] = []
    interactions: List[CustomerInteractionOut] = []
    signals: List[BusinessSignalOut] = []
    owned_product_ids: List[str] = []
    owned_categories: List[str] = []
    unpurchased_categories: List[str] = []
    wallet_share_estimate: Dict[str, Any] = {}

# ----------------- Opportunity Notes & History -----------------
class OpportunityNoteCreate(BaseModel):
    author_name: str
    author_role: str
    note: str

class OpportunityNoteOut(BaseModel):
    id: int
    opportunity_id: str
    author_name: str
    author_role: str
    note: str
    created_at: datetime

    class Config:
        from_attributes = True

class OpportunityHistoryOut(BaseModel):
    id: int
    opportunity_id: str
    from_status: str
    to_status: str
    changed_by: str
    change_reason: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

# ----------------- Opportunity -----------------
class OpportunityBase(BaseModel):
    id: str
    customer_id: str
    recommendation_type: str  # Cross-sell, Upsell, Integrated Solution
    product_id: Optional[str] = None
    solution_name: Optional[str] = None
    solution_components: Optional[str] = "[]"
    estimated_value: float
    confidence_score: float
    conversion_probability: float = 0.5
    priority: str = "Medium"
    assigned_division_id: str
    assigned_rep_id: Optional[str] = None
    supporting_division_ids: Optional[str] = "[]"
    status: str = "Detected"
    score_breakdown: Optional[str] = "{}"
    explanation: str
    supporting_signals: Optional[str] = "[]"
    expected_closing_date: Optional[date] = None
    next_follow_up_date: Optional[date] = None
    loss_reason: Optional[str] = None

class OpportunityCreate(BaseModel):
    customer_id: str
    recommendation_type: str
    product_id: Optional[str] = None
    solution_name: Optional[str] = None
    solution_components: Optional[List[str]] = []
    estimated_value: float
    assigned_division_id: str
    assigned_rep_id: Optional[str] = None
    explanation: str

class OpportunityUpdate(BaseModel):
    status: Optional[str] = None
    assigned_rep_id: Optional[str] = None
    assigned_division_id: Optional[str] = None
    estimated_value: Optional[float] = None
    next_follow_up_date: Optional[date] = None
    expected_closing_date: Optional[date] = None
    loss_reason: Optional[str] = None
    notes: Optional[str] = None
    changed_by: Optional[str] = "Sales Representative"

class OpportunityAssignRequest(BaseModel):
    assigned_rep_id: str
    assigned_division_id: Optional[str] = None
    supporting_division_ids: Optional[List[str]] = []
    assigned_by: Optional[str] = "Sales Manager"
    reason: Optional[str] = "Manual reassignment"

class OpportunityOut(OpportunityBase):
    customer_name: Optional[str] = None
    customer_industry: Optional[str] = None
    customer_segment: Optional[str] = None
    product_name: Optional[str] = None
    product_category: Optional[str] = None
    division_name: Optional[str] = None
    rep_name: Optional[str] = None
    created_at: datetime
    last_updated_at: datetime
    notes: List[OpportunityNoteOut] = []
    history: List[OpportunityHistoryOut] = []

    class Config:
        from_attributes = True

# ----------------- Dashboard & Analytics -----------------
class DashboardSummary(BaseModel):
    total_customers: int
    total_products: int
    active_opportunities: int
    potential_pipeline_value: float
    won_revenue: float
    cross_sell_count: int
    upsell_count: int
    integrated_solution_count: int
    average_opportunity_score: float
    conversion_rate: float

class AnalyticsOverview(BaseModel):
    total_pipeline_value: float
    total_won_revenue: float
    cross_sell_revenue: float
    upsell_revenue: float
    integrated_solution_revenue: float
    conversion_rate: float
    avg_deal_size: float
    avg_sales_cycle_days: float
    unassigned_count: int
    aging_over_30_days: int

# ----------------- Pilot Metrics -----------------
class PilotMetricOut(BaseModel):
    id: str
    metric_name: str
    category: str
    baseline_value: float
    target_value: float
    current_value: float
    unit: str
    month_trends: str  # JSON list
    status: str
    description: Optional[str] = None

    class Config:
        from_attributes = True

# ----------------- Data Quality -----------------
class DataQualityIssueOut(BaseModel):
    id: int
    issue_type: str
    entity_type: str
    entity_id: str
    description: str
    original_value: Optional[str] = None
    cleaned_value: Optional[str] = None
    is_resolved: bool
    detected_at: datetime

    class Config:
        from_attributes = True
