export interface Division {
  id: string;
  name: string;
  code: string;
  description?: string;
  target_quarterly_revenue: number;
  sales_rep_count?: number;
  product_count?: number;
  active_opp_count?: number;
  won_revenue?: number;
}

export interface SalesRepresentative {
  id: string;
  name: string;
  email: string;
  division_id: string;
  division_name?: string;
  expertise: string;
  region: string;
  active_opportunity_count: number;
  quota_target: number;
  won_revenue: number;
  availability_status: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  division_id: string;
  division_name?: string;
  unit_price: number;
  description?: string;
  revenue_type: string;
  recurring_annual_value: number;
  margin_pct: number;
  compatible_products: string[];
}

export interface Purchase {
  id: string;
  product_id: string;
  product_name: string;
  category: string;
  purchase_date: string;
  quantity: number;
  unit_price: number;
  total_value: number;
  invoice_number?: string;
}

export interface CustomerInteraction {
  id: string;
  interaction_type: string;
  date: string;
  description: string;
  detected_intent?: string;
  sentiment: string;
}

export interface BusinessSignal {
  id: string;
  signal_type: string;
  description: string;
  date_detected: string;
  confidence: number;
  status: string;
}

export interface OpportunityScoreBreakdown {
  product_compatibility: number;
  customer_industry_relevance: number;
  purchase_history_relevance: number;
  peer_customer_patterns: number;
  business_signals: number;
  budget_suitability: number;
}

export interface OpportunityNote {
  id: number;
  opportunity_id: string;
  author_name: string;
  author_role: string;
  note: string;
  created_at: string;
}

export interface OpportunityHistory {
  id: number;
  opportunity_id: string;
  from_status: string;
  to_status: string;
  changed_by: string;
  change_reason?: string;
  timestamp: string;
}

export interface Opportunity {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_industry: string;
  customer_segment: string;
  recommendation_type: "Cross-sell" | "Upsell" | "Integrated Solution";
  product_id?: string;
  product_name?: string;
  product_category?: string;
  solution_name?: string;
  solution_components: string[];
  estimated_value: number;
  confidence_score: number;
  conversion_probability: number;
  priority: "High" | "Medium" | "Low";
  assigned_division_id: string;
  division_name: string;
  assigned_rep_id?: string;
  rep_name: string;
  supporting_division_ids: string[];
  status: "Detected" | "Assigned" | "Accepted" | "Contacted" | "Proposal Sent" | "Negotiation" | "Won" | "Lost";
  score_breakdown: OpportunityScoreBreakdown;
  explanation: string;
  supporting_signals: string[];
  created_at: string;
  last_updated_at: string;
  expected_closing_date?: string;
  next_follow_up_date?: string;
  loss_reason?: string;
  notes: OpportunityNote[];
  history: OpportunityHistory[];
}

export interface Customer {
  id: string;
  company_name: string;
  industry: string;
  location: string;
  company_size: string;
  employee_count: number;
  annual_it_budget: number;
  customer_segment: string;
  assigned_rep_id?: string;
  assigned_rep_name?: string;
  assigned_division_id?: string;
  assigned_division_name?: string;
  total_historical_spend: number;
  last_purchase_date?: string;
  purchase_count: number;
  relationship_status: string;
  credit_rating: string;
  created_at?: string;
}

export interface CustomerDetail {
  customer: Customer;
  purchases: Purchase[];
  interactions: CustomerInteraction[];
  signals: BusinessSignal[];
  opportunities: Opportunity[];
  owned_categories: string[];
  unpurchased_categories: string[];
  owned_product_ids: string[];
  wallet_share: {
    wallet_share_percentage: number;
    annual_it_budget: number;
    estimated_annual_spend_with_us: number;
    unrealized_potential_value: number;
    opportunity_headroom: string;
  };
}

export interface DashboardSummary {
  total_customers: number;
  total_products: number;
  active_opportunities: number;
  potential_pipeline_value: number;
  won_revenue: number;
  cross_sell_count: number;
  upsell_count: number;
  integrated_solution_count: number;
  average_opportunity_score: number;
  conversion_rate: number;
}

export interface PilotMetric {
  id: string;
  metric_name: string;
  category: string;
  baseline_value: number;
  target_value: number;
  current_value: number;
  unit: string;
  pct_improvement: number;
  month_trends: number[];
  status: string;
  description?: string;
}

export interface PilotPhase {
  month: number;
  name: string;
  focus: string;
  status: string;
  key_deliverables: string[];
}

export interface PilotTimeline {
  phases: PilotPhase[];
  decision_framework: {
    scale_criteria: Array<{
      metric: string;
      threshold: string;
      achieved: string;
      status: string;
    }>;
    recommendation: string;
    justification: string;
  };
}

export interface DataQualityIssue {
  id: number;
  issue_type: string;
  entity_type: string;
  entity_id: string;
  description: string;
  original_value?: string;
  cleaned_value?: string;
  is_resolved: boolean;
  detected_at: string;
}

export interface RoleConfig {
  role_id: "sales_rep" | "sales_manager" | "admin";
  role_name: string;
  description: string;
  default_user_id: string;
  default_user_name: string;
  division: string;
  available_reps?: Array<{ id: string; name: string; division: string }>;
}
