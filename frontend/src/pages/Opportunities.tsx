import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Search,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  Building2,
  DollarSign,
  ArrowRight
} from "lucide-react";
import { api } from "../services/api";
import { Opportunity, Division } from "../types";
import { useRole } from "../context/RoleContext";

export const Opportunities: React.FC = () => {
  const { showToast } = useRole();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("All");
  const [oppType, setOppType] = useState("All");
  const [status, setStatus] = useState("All");
  const [divisionId, setDivisionId] = useState("All");
  const [minScore, setMinScore] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Detail Modal
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  useEffect(() => {
    api.getDivisions().then(setDivisions).catch(console.error);
  }, []);

  const fetchOpportunities = () => {
    setLoading(true);
    api.getOpportunities({
      search: search || undefined,
      priority: priority !== "All" ? priority : undefined,
      recommendation_type: oppType !== "All" ? oppType : undefined,
      status: status !== "All" ? status : undefined,
      division_id: divisionId !== "All" ? divisionId : undefined,
      min_score: minScore > 0 ? minScore : undefined,
      page,
      limit: 15
    })
      .then((data) => {
        setOpportunities(data.opportunities);
        setTotal(data.total);
        setTotalPages(data.total_pages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOpportunities();
  }, [page, priority, oppType, status, divisionId, minScore]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchOpportunities();
  };

  const handleRegenerate = async () => {
    try {
      setIsRegenerating(true);
      const res = await api.triggerGenerateRecommendations();
      showToast(`Regeneration complete: ${res.generated_count} opportunities rescored!`, "success");
      fetchOpportunities();
    } catch (err: any) {
      showToast(err.message || "Failed to regenerate", "error");
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Intelligent Recommendation Engine
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Discover the next <span className="serif-italic-accent">best opportunity.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            High-margin cross-sell products and integrated solution bundles prioritized by 6-factor customer affinity.
          </p>
        </div>

        <button
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className="neura-btn-accent text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
          <span>{isRegenerating ? "Scoring Catalog..." : "Regenerate Recommendations"}</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="neura-card p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#667A9E] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search opportunity, company name, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F8FF] border border-[#DCE4F2] rounded-full focus:outline-none focus:border-[#347EFF] text-[#10213F] placeholder-[#667A9E]"
            />
          </div>

          <select
            value={oppType}
            onChange={(e) => { setOppType(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="Cross-sell">Cross-sell</option>
            <option value="Upsell">Upsell</option>
            <option value="Integrated Solution">Integrated Solution</option>
          </select>

          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            className="text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none cursor-pointer"
          >
            <option value="All">All Priorities</option>
            <option value="High">High (80-100 Score)</option>
            <option value="Medium">Medium (50-79 Score)</option>
            <option value="Low">Low (&lt;50 Score)</option>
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

          <div className="flex items-center gap-2 text-xs bg-[#F6F8FF] border border-[#DCE4F2] rounded-full px-3.5 py-1.5">
            <span className="text-[#667A9E]">Min Score: {minScore}%</span>
            <input
              type="range"
              min="0"
              max="90"
              step="10"
              value={minScore}
              onChange={(e) => { setMinScore(Number(e.target.value)); setPage(1); }}
              className="w-20 cursor-pointer accent-[#347EFF]"
            />
          </div>

          <button
            type="submit"
            className="neura-btn-primary px-5 py-2 text-xs"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Opportunities Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 py-20 text-center text-[#667A9E]">
            <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Analyzing customer buying signals & historical affinities...
          </div>
        ) : opportunities.length === 0 ? (
          <div className="col-span-3 py-20 text-center text-[#667A9E]">
            No opportunities match current criteria. Try lowering the score threshold.
          </div>
        ) : (
          opportunities.map((opp) => (
            <div
              key={opp.id}
              onClick={() => setSelectedOpp(opp)}
              className="neura-card p-5 hover:border-[#347EFF] hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group"
            >
              <div className="space-y-3.5">
                {/* Header Badge Row */}
                <div className="flex items-center justify-between">
                  <span className="neura-badge text-[9px]">
                    {opp.recommendation_type}
                  </span>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    opp.priority === "High"
                      ? "bg-[#EAF1FF] text-[#347EFF]"
                      : opp.priority === "Medium"
                      ? "bg-[#EEF3FF] text-[#10213F]"
                      : "bg-slate-100 text-[#667A9E]"
                  }`}>
                    {opp.priority} Priority
                  </span>
                </div>

                {/* Title & Customer */}
                <div>
                  <h3 className="font-serif text-base font-bold text-[#10213F] group-hover:text-[#347EFF] transition-colors line-clamp-1">
                    {opp.solution_name || opp.product_name}
                  </h3>
                  <div className="text-xs text-[#667A9E] mt-0.5 flex items-center gap-1.5 truncate">
                    <Building2 className="w-3.5 h-3.5 text-[#667A9E] shrink-0" />
                    <span className="font-medium text-[#10213F]">{opp.customer_name}</span>
                    <span>•</span>
                    <span>{opp.customer_industry}</span>
                  </div>
                </div>

                {/* Deal Value & Match Score */}
                <div className="p-3 bg-[#F6F8FF] rounded-xl border border-[#EEF3FF] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-[#667A9E] uppercase font-semibold">Deal Value</div>
                    <div className="text-sm font-bold text-[#10213F]">
                      ₹{(opp.estimated_value / 100000).toFixed(2)} Lakhs
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#667A9E] uppercase font-semibold">AI Match</div>
                    <div className="text-sm font-serif font-bold text-[#347EFF]">
                      {opp.confidence_score}%
                    </div>
                  </div>
                </div>

                {/* Explanation Snippet */}
                <p className="text-xs text-[#667A9E] line-clamp-3 leading-relaxed">
                  {opp.explanation}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-3.5 mt-3 border-t border-[#EEF3FF] flex items-center justify-between text-xs text-[#667A9E]">
                <span className="truncate max-w-[150px] font-medium">
                  {opp.division_name}
                </span>
                <span className="font-semibold text-[#347EFF] flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                  View Formula <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="p-4 neura-card flex items-center justify-between text-xs text-[#667A9E]">
        <div>Showing page {page} of {totalPages} ({total} opportunities)</div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3.5 py-1 bg-white border border-[#DCE4F2] rounded-full font-medium disabled:opacity-40 hover:bg-[#EEF3FF]"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3.5 py-1 bg-white border border-[#DCE4F2] rounded-full font-medium disabled:opacity-40 hover:bg-[#EEF3FF]"
          >
            Next
          </button>
        </div>
      </div>

      {/* Detailed Transparent Scoring Modal */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 bg-[#10213F]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#DCE4F2] p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="neura-badge text-[10px]">
                  {selectedOpp.recommendation_type}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#10213F] mt-1.5">
                  {selectedOpp.solution_name || selectedOpp.product_name}
                </h3>
                <div className="text-xs text-[#667A9E] mt-0.5">
                  Account: <strong className="text-[#10213F]">{selectedOpp.customer_name}</strong> ({selectedOpp.customer_industry})
                </div>
              </div>
              <button
                onClick={() => setSelectedOpp(null)}
                className="text-[#667A9E] hover:text-[#10213F] p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* AI Explanation Callout */}
            <div className="p-4 rounded-2xl bg-[#EEF3FF]/70 border border-[#DCE4F2] space-y-1.5">
              <span className="text-[10px] font-bold text-[#347EFF] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                AI Recommendation Rationale
              </span>
              <p className="text-xs text-[#10213F] leading-relaxed">
                {selectedOpp.explanation}
              </p>
            </div>

            {/* Transparent 6-Factor Scoring Breakdown */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#10213F] uppercase tracking-wider">
                  Transparent 6-Factor Scoring Formula
                </span>
                <span className="text-xs font-serif font-bold text-[#347EFF]">
                  Score: {selectedOpp.confidence_score} / 100
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {/* 1. Compatibility 25% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">Product Compatibility (25% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.product_compatibility || 85}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.product_compatibility || 85}%` }} />
                  </div>
                </div>

                {/* 2. Industry 20% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">Industry Relevance (20% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.customer_industry_relevance || 90}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.customer_industry_relevance || 90}%` }} />
                  </div>
                </div>

                {/* 3. History 20% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">Purchase Whitespace (20% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.purchase_history_relevance || 88}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.purchase_history_relevance || 88}%` }} />
                  </div>
                </div>

                {/* 4. Peers 15% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">Similar Peer Patterns (15% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.peer_customer_patterns || 75}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.peer_customer_patterns || 75}%` }} />
                  </div>
                </div>

                {/* 5. Signals 10% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">Active Business Signals (10% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.business_signals || 90}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.business_signals || 90}%` }} />
                  </div>
                </div>

                {/* 6. Budget 10% */}
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className="text-[#667A9E]">IT Budget Fit (10% weight)</span>
                    <span className="font-bold text-[#10213F]">{selectedOpp.score_breakdown.budget_suitability || 85}%</span>
                  </div>
                  <div className="w-full bg-[#EEF3FF] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#347EFF] h-full rounded-full" style={{ width: `${selectedOpp.score_breakdown.budget_suitability || 85}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Parameters */}
            <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] text-xs">
              <div>
                <span className="text-[#667A9E]">Estimated Value:</span>
                <div className="font-bold text-[#10213F] text-sm">₹{(selectedOpp.estimated_value / 100000).toFixed(2)} L</div>
              </div>
              <div>
                <span className="text-[#667A9E]">Win Probability:</span>
                <div className="font-bold text-emerald-700 text-sm">{(selectedOpp.conversion_probability * 100).toFixed(0)}%</div>
              </div>
              <div>
                <span className="text-[#667A9E]">Assigned Lead:</span>
                <div className="font-bold text-[#10213F] text-sm">{selectedOpp.rep_name}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <Link
                to="/opportunities/manage"
                className="neura-btn-accent text-xs"
              >
                <span>Track in Sales Pipeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => setSelectedOpp(null)}
                className="neura-btn-secondary text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
