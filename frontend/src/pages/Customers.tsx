import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  Eye,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  Sparkles,
  ShoppingBag,
  Clock,
  Layers,
  CheckCircle,
  X,
  FileText,
  AlertCircle,
  ChevronRight
} from "lucide-react";
import { api } from "../services/api";
import { Customer, CustomerDetail, Division } from "../types";
import { useRole } from "../context/RoleContext";

export const Customers: React.FC = () => {
  const { showToast } = useRole();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(initialSearch);
  const [industry, setIndustry] = useState("All");
  const [segment, setSegment] = useState("All");
  const [divisionId, setDivisionId] = useState("All");
  const [relationshipStatus, setRelationshipStatus] = useState("All");

  const [divisions, setDivisions] = useState<Division[]>([]);

  // Selected customer for detail drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    api.getDivisions().then(setDivisions).catch(console.error);
  }, []);

  const fetchCustomers = () => {
    setLoading(true);
    api.getCustomers({
      search: search || undefined,
      industry: industry !== "All" ? industry : undefined,
      segment: segment !== "All" ? segment : undefined,
      division_id: divisionId !== "All" ? divisionId : undefined,
      relationship_status: relationshipStatus !== "All" ? relationshipStatus : undefined,
      page,
      limit: 15
    })
      .then((data) => {
        setCustomers(data.customers);
        setTotal(data.total);
        setTotalPages(data.total_pages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, industry, segment, divisionId, relationshipStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const handleOpenDetail = (id: string) => {
    setSelectedCustomerId(id);
    setDetailLoading(true);
    api.getCustomerDetail(id)
      .then(setCustomerDetail)
      .catch(console.error)
      .finally(() => setDetailLoading(false));
  };

  const handleCreateFromWhitespace = async (cat: string) => {
    if (!customerDetail) return;
    try {
      const divMap: Record<string, string> = {
        "Servers": "div_ent_comp",
        "Storage": "div_ent_comp",
        "Laptops and Desktops": "div_ent_comp",
        "Networking Equipment": "div_net_infra",
        "Cybersecurity": "div_cyber_sec",
        "Cloud Infrastructure": "div_cloud_dc",
        "Data Centre Solutions": "div_cloud_dc",
        "Software Licensing": "div_soft_serv",
        "IT Services": "div_soft_serv",
        "Unified Communications": "div_unif_comm"
      };
      const divId = divMap[cat] || "div_ent_comp";
      const res = await api.createOpportunity({
        customer_id: customerDetail.customer.id,
        recommendation_type: "Cross-sell",
        solution_name: `${cat} Modernization Initiative`,
        estimated_value: 380000.0,
        assigned_division_id: divId,
        explanation: `Targeted whitespace expansion opportunity for ${cat} generated directly from customer account profile.`
      });
      showToast(`Created opportunity ${res.id} for ${cat}! Routed to ${res.rep_name}.`, "success");
      handleOpenDetail(customerDetail.customer.id);
    } catch (err: any) {
      showToast(err.message || "Failed to create opportunity", "error");
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Account Intelligence
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Your customer <span className="serif-italic-accent">intelligence directory.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Unified profiles showing IT budgets, distributor wallet share, product whitespace gaps, and buying intent signals.
          </p>
        </div>

        <div className="text-xs text-[#667A9E] bg-white border border-[#DCE4F2] px-3.5 py-1.5 rounded-full shadow-2xs font-medium">
          Showing <strong className="text-[#10213F]">{customers.length}</strong> of {total} verified accounts
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="neura-card p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#667A9E] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search company name, city, customer ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F8FF] border border-[#DCE4F2] rounded-full focus:outline-none focus:border-[#347EFF] text-[#10213F] placeholder-[#667A9E]"
            />
          </div>

          <select
            value={industry}
            onChange={(e) => { setIndustry(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Industries</option>
            <option value="IT Services">IT Services</option>
            <option value="Banking and Financial Services">Banking & BFSI</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Retail">Retail</option>
            <option value="Education">Education</option>
            <option value="Telecommunications">Telecommunications</option>
            <option value="Government">Government</option>
          </select>

          <select
            value={segment}
            onChange={(e) => { setSegment(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Segments</option>
            <option value="Strategic Tier 1">Strategic Tier 1</option>
            <option value="Growth Tier 2">Growth Tier 2</option>
            <option value="Standard Tier 3">Standard Tier 3</option>
          </select>

          <select
            value={divisionId}
            onChange={(e) => { setDivisionId(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Divisions</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            value={relationshipStatus}
            onChange={(e) => { setRelationshipStatus(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expanding">Expanding</option>
            <option value="At Risk">At Risk</option>
            <option value="Dormant">Dormant</option>
          </select>

          <button
            type="submit"
            className="neura-btn-primary px-5 py-2 text-xs"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Customers Table */}
      <div className="neura-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#667A9E]">
            <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
              <tr>
                <th className="py-3 px-5">Account ID</th>
                <th className="py-3 px-5">Company Name</th>
                <th className="py-3 px-5">Industry & City</th>
                <th className="py-3 px-5">Tier / Size</th>
                <th className="py-3 px-5">Annual IT Budget</th>
                <th className="py-3 px-5">Historical Spend</th>
                <th className="py-3 px-5">Orders</th>
                <th className="py-3 px-5">Assigned Rep</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FF]">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-[#667A9E]">
                    Loading accounts...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-[#667A9E]">
                    No accounts match current criteria.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F6F8FF] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-[11px] text-[#667A9E]">{c.id}</td>
                    <td className="py-3.5 px-5 font-semibold text-[#10213F]">
                      <button
                        onClick={() => handleOpenDetail(c.id)}
                        className="text-left hover:text-[#347EFF] font-bold transition-colors"
                      >
                        {c.company_name}
                      </button>
                      <div className="text-[10px] text-[#667A9E] font-normal">Rating: {c.credit_rating}</div>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="text-[#10213F]">{c.industry}</div>
                      <div className="text-[10px] text-[#667A9E]">{c.location}</div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        c.customer_segment === "Strategic Tier 1"
                          ? "bg-[#EAF1FF] text-[#347EFF] border border-[#DCE4F2]"
                          : c.customer_segment === "Growth Tier 2"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {c.customer_segment}
                      </span>
                      <div className="text-[10px] text-[#667A9E] mt-0.5">{c.company_size}</div>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#10213F]">
                      ₹{(c.annual_it_budget / 100000).toFixed(1)} L
                    </td>
                    <td className="py-3.5 px-5 font-bold text-[#10213F]">
                      ₹{(c.total_historical_spend / 100000).toFixed(2)} L
                    </td>
                    <td className="py-3.5 px-5 text-[#10213F]">{c.purchase_count}</td>
                    <td className="py-3.5 px-5">
                      <div className="text-[#10213F]">{c.assigned_rep_name}</div>
                      <div className="text-[10px] text-[#667A9E]">{c.assigned_division_name}</div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.relationship_status === "Expanding"
                          ? "bg-emerald-50 text-emerald-700"
                          : c.relationship_status === "Active"
                          ? "bg-[#EAF1FF] text-[#347EFF]"
                          : c.relationship_status === "At Risk"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {c.relationship_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleOpenDetail(c.id)}
                        className="px-3 py-1 text-xs font-semibold text-[#347EFF] hover:bg-[#EAF1FF] rounded-full transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-[#DCE4F2] flex items-center justify-between text-xs text-[#667A9E] bg-[#EEF3FF]/30">
          <div>Page {page} of {totalPages}</div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 bg-white border border-[#DCE4F2] rounded-full font-medium disabled:opacity-40 hover:bg-[#EEF3FF]"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 bg-white border border-[#DCE4F2] rounded-full font-medium disabled:opacity-40 hover:bg-[#EEF3FF]"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Customer Intelligence Slide-over Profile Drawer */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 bg-[#10213F]/30 backdrop-blur-xs flex justify-end animate-in fade-in-50">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right border-l border-[#DCE4F2]">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#DCE4F2] flex items-center justify-between bg-[#F6F8FF]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#10213F] text-white flex items-center justify-center font-serif text-lg font-bold">
                  {customerDetail?.customer.company_name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[#10213F]">
                    {customerDetail ? customerDetail.customer.company_name : "Loading profile..."}
                  </h3>
                  <div className="text-xs text-[#667A9E] flex items-center gap-2">
                    <span>{customerDetail?.customer.id}</span>
                    <span>•</span>
                    <span>{customerDetail?.customer.industry}</span>
                    <span>•</span>
                    <span>{customerDetail?.customer.location}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 text-[#667A9E] hover:text-[#10213F] rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {detailLoading || !customerDetail ? (
                <div className="flex items-center justify-center h-48">
                  <div className="w-6 h-6 border-2 border-[#347EFF] border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {/* Wallet Share & Headroom Card */}
                  <div className="p-5 rounded-2xl bg-[#EEF3FF]/70 border border-[#DCE4F2] space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#347EFF]">
                        Wallet Share & Whitespace Expansion Headroom
                      </span>
                      <span className="neura-badge text-[10px]">
                        {customerDetail.wallet_share.opportunity_headroom} Headroom
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#10213F]">
                        <span>Distributor Penetration: {customerDetail.wallet_share.wallet_share_percentage}%</span>
                        <span>Annual IT Budget: ₹{(customerDetail.customer.annual_it_budget / 100000).toFixed(1)} L</span>
                      </div>
                      <div className="w-full bg-[#DCE4F2] rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-[#347EFF] h-full rounded-full transition-all"
                          style={{ width: `${customerDetail.wallet_share.wallet_share_percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-[#DCE4F2]">
                      <div>
                        <span className="text-[#667A9E]">Unrealized Potential Revenue:</span>
                        <div className="font-serif font-bold text-[#10213F] text-base">
                          ₹{(customerDetail.wallet_share.unrealized_potential_value / 100000).toFixed(2)} L
                        </div>
                      </div>
                      <div>
                        <span className="text-[#667A9E]">Account Relationship:</span>
                        <div className="font-semibold text-emerald-700 text-sm">
                          {customerDetail.customer.relationship_status}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Whitespace Category Gap Analysis */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-[#10213F] uppercase tracking-wider">
                      Category Whitespace (Zero Current Spend)
                    </h4>
                    <p className="text-[11px] text-[#667A9E]">
                      High-margin cross-sell opportunities with zero historical orders from this client:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {customerDetail.unpurchased_categories.map((cat, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleCreateFromWhitespace(cat)}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-white text-[#10213F] border border-[#DCE4F2] hover:border-[#347EFF] hover:text-[#347EFF] transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          title={`Click to generate and route cross-sell opportunity for ${cat}`}
                        >
                          <span>+ {cat}</span>
                          <span className="text-[10px] text-[#347EFF] font-bold">Create Deal</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active AI Next-Best Recommendations */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-[#10213F] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#347EFF]" />
                      AI Next-Best Recommendations ({customerDetail.opportunities.length})
                    </h4>
                    <div className="space-y-2.5">
                      {customerDetail.opportunities.map((opp) => (
                        <div key={opp.id} className="p-4 rounded-xl border border-[#DCE4F2] bg-white space-y-2 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#10213F] text-xs">
                              {opp.solution_name || opp.product_name}
                            </span>
                            <span className="text-xs font-bold text-[#347EFF]">
                              ₹{(opp.estimated_value / 100000).toFixed(2)} L
                            </span>
                          </div>
                          <p className="text-[11px] text-[#667A9E] leading-relaxed bg-[#F6F8FF] p-2.5 rounded-lg border border-[#EEF3FF]">
                            {opp.explanation}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-[#667A9E] pt-1">
                            <span>Score: <strong className="text-[#347EFF]">{opp.confidence_score}%</strong></span>
                            <span>Assigned Lead: <strong className="text-[#10213F]">{opp.rep_name}</strong></span>
                            <span>Status: <strong className="text-[#10213F]">{opp.status}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Purchase History */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-[#10213F] uppercase tracking-wider">
                      Purchase History ({customerDetail.purchases.length} Records)
                    </h4>
                    <div className="border border-[#DCE4F2] rounded-xl overflow-hidden max-h-52 overflow-y-auto">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
                          <tr>
                            <th className="py-2 px-3">Date</th>
                            <th className="py-2 px-3">Product</th>
                            <th className="py-2 px-3">Qty</th>
                            <th className="py-2 px-3 text-right">Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF3FF]">
                          {customerDetail.purchases.map((p) => (
                            <tr key={p.id}>
                              <td className="py-1.5 px-3 text-[#667A9E]">{p.purchase_date}</td>
                              <td className="py-1.5 px-3 font-medium text-[#10213F]">{p.product_name}</td>
                              <td className="py-1.5 px-3 text-[#667A9E]">{p.quantity}</td>
                              <td className="py-1.5 px-3 text-right font-semibold text-[#10213F]">
                                ₹{(p.total_value / 100000).toFixed(2)} L
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
