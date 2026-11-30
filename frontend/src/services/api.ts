import {
  DashboardSummary, Customer, CustomerDetail, Opportunity,
  Product, Division, SalesRepresentative, PilotMetric,
  PilotTimeline, DataQualityIssue, RoleConfig
} from "../types";

const API_BASE = "/api";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers
    },
    ...options
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `API error: ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  // Health & Roles
  getHealth: () => fetchJson<{ status: string; platform: string; client: string }>("/health"),
  getDemoRoles: () => fetchJson<{ roles: RoleConfig[] }>("/demo/roles"),

  // Dashboard
  getDashboardSummary: () => fetchJson<DashboardSummary>("/dashboard/summary"),
  getDashboardRevenue: () => fetchJson<Array<{ month: string; revenue: number; cross_sell: number; target: number }>>("/dashboard/revenue"),
  getDashboardCharts: () => fetchJson<{
    by_division: Array<{ division: string; count: number; pipeline_value: number }>;
    by_status: Array<{ status: string; count: number }>;
    by_type: Array<{ type: string; count: number }>;
    top_categories: Array<{ category: string; count: number }>;
    sales_reps: Array<{ name: string; won_revenue: number; quota: number; active_opps: number }>;
  }>("/dashboard/charts"),

  // Customers
  getCustomers: (params?: {
    search?: string;
    industry?: string;
    segment?: string;
    division_id?: string;
    relationship_status?: string;
    page?: number;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.industry) query.set("industry", params.industry);
    if (params?.segment) query.set("segment", params.segment);
    if (params?.division_id) query.set("division_id", params.division_id);
    if (params?.relationship_status) query.set("relationship_status", params.relationship_status);
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    return fetchJson<{
      total: number;
      page: number;
      limit: number;
      total_pages: number;
      customers: Customer[];
    }>(`/customers?${query.toString()}`);
  },

  getCustomerDetail: (id: string) => fetchJson<CustomerDetail>(`/customers/${id}`),

  // Products & Divisions
  getProducts: (category?: string, divisionId?: string) => {
    const q = new URLSearchParams();
    if (category) q.set("category", category);
    if (divisionId) q.set("division_id", divisionId);
    return fetchJson<Product[]>(`/products?${q.toString()}`);
  },
  getDivisions: () => fetchJson<Division[]>("/divisions"),
  getSalesReps: (divisionId?: string) => {
    const q = new URLSearchParams();
    if (divisionId) q.set("division_id", divisionId);
    return fetchJson<SalesRepresentative[]>(`/sales-reps?${q.toString()}`);
  },

  // Opportunities
  getOpportunities: (params?: {
    search?: string;
    priority?: string;
    recommendation_type?: string;
    status?: string;
    division_id?: string;
    rep_id?: string;
    min_score?: number;
    page?: number;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.priority) query.set("priority", params.priority);
    if (params?.recommendation_type) query.set("recommendation_type", params.recommendation_type);
    if (params?.status) query.set("status", params.status);
    if (params?.division_id) query.set("division_id", params.division_id);
    if (params?.rep_id) query.set("rep_id", params.rep_id);
    if (params?.min_score !== undefined) query.set("min_score", params.min_score.toString());
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    return fetchJson<{
      total: number;
      page: number;
      limit: number;
      total_pages: number;
      opportunities: Opportunity[];
    }>(`/opportunities?${query.toString()}`);
  },

  getOpportunityById: (id: string) => fetchJson<Opportunity>(`/opportunities/${id}`),

  createOpportunity: (payload: {
    customer_id: string;
    recommendation_type: string;
    product_id?: string;
    solution_name?: string;
    solution_components?: string[];
    estimated_value: number;
    assigned_division_id: string;
    assigned_rep_id?: string;
    explanation: string;
  }) => fetchJson<Opportunity>("/opportunities", {
    method: "POST",
    body: JSON.stringify(payload)
  }),

  updateOpportunity: (id: string, payload: {
    status?: string;
    assigned_rep_id?: string;
    estimated_value?: number;
    next_follow_up_date?: string;
    expected_closing_date?: string;
    loss_reason?: string;
    notes?: string;
    changed_by?: string;
  }) => fetchJson<Opportunity>(`/opportunities/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  }),

  addOpportunityNote: (id: string, payload: { author_name: string; author_role: string; note: string }) =>
    fetchJson<any>(`/opportunities/${id}/notes`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  assignOpportunity: (id: string, payload: {
    assigned_rep_id: string;
    assigned_by?: string;
    reason?: string;
  }) => fetchJson<Opportunity>(`/opportunities/${id}/assign`, {
    method: "POST",
    body: JSON.stringify(payload)
  }),

  // AI & Routing
  triggerGenerateRecommendations: () => fetchJson<{ success: boolean; message: string; generated_count: number }>("/ai/generate-recommendations", { method: "POST" }),

  getTeamWorkload: () => fetchJson<Array<{
    rep_id: string;
    rep_name: string;
    division_id: string;
    division_name: string;
    region: string;
    expertise: string;
    active_opp_count: number;
    pipeline_value: number;
    quota_target: number;
    won_revenue: number;
    quota_attainment_pct: number;
    availability_status: string;
  }>>("/routing/team-workload"),

  getUnassignedAndOverdue: () => fetchJson<{
    unassigned_count: number;
    overdue_count: number;
    unassigned_opportunities: Opportunity[];
    overdue_opportunities: Opportunity[];
  }>("/routing/unassigned"),

  calculateOptimalRouting: (oppId: string) => fetchJson<{
    success: boolean;
    rep_id: string;
    rep_name: string;
    score: number;
    reason: string;
    division_id: string;
    ranked_candidates: Array<{
      rep_id: string;
      rep_name: string;
      score: number;
      active_opps: number;
      region: string;
      status: string;
    }>;
  }>(`/routing/calculate/${oppId}`, { method: "POST" }),

  autoRouteAll: () => fetchJson<{ success: boolean; message: string; routed_count: number }>("/routing/auto-route-all", { method: "POST" }),

  // Workspace
  getSalesRepWorkspace: (repId: string) => fetchJson<{
    rep: SalesRepresentative & { quota_progress_pct: number; conversion_rate: number };
    kpis: {
      active_opportunities: number;
      high_priority_count: number;
      upcoming_followups_count: number;
      action_required_count: number;
      pipeline_value: number;
      won_revenue: number;
    };
    opportunities: Opportunity[];
    high_priority_leads: Opportunity[];
    upcoming_followups: Opportunity[];
    action_required: Opportunity[];
  }>(`/workspace/rep/${repId}`),

  // Analytics
  getAnalyticsOverview: (divisionId?: string) => {
    const q = new URLSearchParams();
    if (divisionId) q.set("division_id", divisionId);
    return fetchJson<{
      overview: {
        total_pipeline_value: number;
        total_won_revenue: number;
        cross_sell_revenue: number;
        upsell_revenue: number;
        integrated_solution_revenue: number;
        conversion_rate: number;
        avg_deal_size: number;
        avg_sales_cycle_days: number;
        unassigned_count: number;
        aging_over_30_days: number;
      };
      divisions: Array<{
        division_id: string;
        division_name: string;
        target: number;
        pipeline: number;
        won_revenue: number;
        attainment_pct: number;
        opportunity_count: number;
      }>;
      aging_distribution: Array<{ bracket: string; count: number }>;
    }>(`/analytics/overview?${q.toString()}`);
  },

  // Pilot
  getPilotMetrics: () => fetchJson<PilotMetric[]>("/pilot/metrics"),
  getPilotTimeline: () => fetchJson<PilotTimeline>("/pilot/timeline"),

  // Settings & Data Quality
  getDataQualityReport: () => fetchJson<{
    total_issues_detected: number;
    resolved_count: number;
    cleanliness_score: number;
    issues: DataQualityIssue[];
  }>("/settings/data-quality"),

  triggerReseed: () => fetchJson<{ success: boolean; message: string }>("/settings/reseed", { method: "POST" })
};
