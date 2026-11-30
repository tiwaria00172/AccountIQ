import React, { useState, useEffect } from "react";
import {
  Briefcase,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  Calendar,
  DollarSign,
  TrendingUp,
  Award,
  ChevronRight,
  MessageSquare,
  Building2,
  AlertCircle
} from "lucide-react";
import { api } from "../services/api";
import { Opportunity } from "../types";
import { useRole } from "../context/RoleContext";

export const MyWorkspace: React.FC = () => {
  const { currentRepId, currentUserName, showToast } = useRole();

  const [workspaceData, setWorkspaceData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Active sub-tab
  const [filterTab, setFilterTab] = useState<"action_required" | "high_priority" | "followups" | "all">("action_required");

  // Interaction Modal
  const [activeOpp, setActiveOpp] = useState<Opportunity | null>(null);
  const [modalStatus, setModalStatus] = useState("");
  const [modalNote, setModalNote] = useState("");
  const [modalDate, setModalDate] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchWorkspace = () => {
    setLoading(true);
    api.getSalesRepWorkspace(currentRepId)
      .then(setWorkspaceData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWorkspace();
  }, [currentRepId]);

  const handleOpenActionModal = (opp: Opportunity) => {
    setActiveOpp(opp);
    setModalStatus(opp.status);
    setModalDate(opp.next_follow_up_date || "");
    setModalNote("");
  };

  const handleQuickAccept = async (oppId: string) => {
    try {
      await api.updateOpportunity(oppId, {
        status: "Accepted",
        changed_by: currentUserName,
        notes: "Sales rep formally accepted lead for active outreach"
      });
      showToast("Opportunity accepted into active sales pipeline!", "success");
      fetchWorkspace();
    } catch (err: any) {
      showToast(err.message || "Failed to accept opportunity", "error");
    }
  };

  const handleQuickDecline = async (oppId: string) => {
    try {
      await api.updateOpportunity(oppId, {
        status: "Lost",
        loss_reason: "Declined by field sales rep (Unsuitable customer budget/timeline)",
        changed_by: currentUserName,
        notes: "Sales rep rejected AI opportunity recommendation"
      });
      showToast("Opportunity declined and archived", "info");
      fetchWorkspace();
    } catch (err: any) {
      showToast(err.message || "Failed to decline opportunity", "error");
    }
  };

  const handleSaveModal = async () => {
    if (!activeOpp) return;
    try {
      setIsUpdating(true);
      await api.updateOpportunity(activeOpp.id, {
        status: modalStatus,
        next_follow_up_date: modalDate || undefined,
        notes: modalNote ? modalNote : undefined,
        changed_by: currentUserName
      });
      showToast("Opportunity progress recorded successfully!", "success");
      setActiveOpp(null);
      fetchWorkspace();
    } catch (err: any) {
      showToast(err.message || "Update failed", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading || !workspaceData) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { rep, kpis } = workspaceData;

  const displayList: Opportunity[] =
    filterTab === "action_required"
      ? workspaceData.action_required
      : filterTab === "high_priority"
      ? workspaceData.high_priority_leads
      : filterTab === "followups"
      ? workspaceData.upcoming_followups
      : workspaceData.opportunities;

  return (
    <div className="space-y-8">
      {/* Salesperson Profile Header (Airy, Minimal, Refined) */}
      <div className="neura-card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-[#10213F] text-white flex items-center justify-center font-serif text-2xl font-bold shadow-xs">
            {rep.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
              Field Sales Representative Workspace
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">{rep.name}</h2>
            <div className="text-xs text-[#667A9E] mt-1 flex flex-wrap items-center gap-2">
              <span>{rep.division_name}</span>
              <span>•</span>
              <span>{rep.region} Region</span>
              <span>•</span>
              <span>{rep.expertise}</span>
            </div>
          </div>
        </div>

        {/* Quota Progress Pill */}
        <div className="p-4 rounded-2xl bg-[#EEF3FF]/70 border border-[#DCE4F2] min-w-[220px]">
          <div className="flex justify-between text-xs text-[#667A9E]">
            <span>Quarterly Attainment</span>
            <span className="font-bold text-[#10213F]">{rep.quota_progress_pct}%</span>
          </div>
          <div className="text-base font-serif font-bold text-[#10213F] mt-1">
            ₹{(rep.won_revenue / 100000).toFixed(1)} L <span className="text-xs font-sans font-normal text-[#667A9E]">/ ₹{(rep.quota_target / 100000).toFixed(1)} L</span>
          </div>
          <div className="w-full bg-[#DCE4F2] h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="bg-[#347EFF] h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, rep.quota_progress_pct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Active Leads</div>
          <div className="text-xl font-serif font-bold text-[#10213F] mt-1">{kpis.active_opportunities}</div>
        </div>
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Pending Action</div>
          <div className="text-xl font-serif font-bold text-[#D99A32] mt-1">{kpis.action_required_count}</div>
        </div>
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">High Priority</div>
          <div className="text-xl font-serif font-bold text-[#347EFF] mt-1">{kpis.high_priority_count}</div>
        </div>
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Due This Week</div>
          <div className="text-xl font-serif font-bold text-[#10213F] mt-1">{kpis.upcoming_followups_count}</div>
        </div>
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Active Pipeline</div>
          <div className="text-xl font-serif font-bold text-emerald-700 mt-1">₹{(kpis.pipeline_value / 100000).toFixed(1)} L</div>
        </div>
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Conversion Rate</div>
          <div className="text-xl font-serif font-bold text-[#10213F] mt-1">{rep.conversion_rate}%</div>
        </div>
      </div>

      {/* Tab Filter */}
      <div className="flex border-b border-[#DCE4F2] text-xs font-semibold gap-6">
        <button
          onClick={() => setFilterTab("action_required")}
          className={`pb-3 flex items-center gap-1.5 transition-colors relative ${
            filterTab === "action_required" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <AlertCircle className="w-4 h-4 text-[#D99A32]" />
          <span>Requires Action ({workspaceData.action_required.length})</span>
        </button>

        <button
          onClick={() => setFilterTab("high_priority")}
          className={`pb-3 flex items-center gap-1.5 transition-colors relative ${
            filterTab === "high_priority" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#347EFF]" />
          <span>High Priority ({workspaceData.high_priority_leads.length})</span>
        </button>

        <button
          onClick={() => setFilterTab("followups")}
          className={`pb-3 flex items-center gap-1.5 transition-colors relative ${
            filterTab === "followups" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <Clock className="w-4 h-4 text-[#667A9E]" />
          <span>Follow-ups Due ({workspaceData.upcoming_followups.length})</span>
        </button>

        <button
          onClick={() => setFilterTab("all")}
          className={`pb-3 flex items-center gap-1.5 transition-colors relative ${
            filterTab === "all" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>All Assigned ({workspaceData.opportunities.length})</span>
        </button>
      </div>

      {/* Opportunity Cards List */}
      <div className="space-y-3.5">
        {displayList.length === 0 ? (
          <div className="neura-card p-16 text-center text-[#667A9E]">
            No opportunities in this category. You're completely up to date!
          </div>
        ) : (
          displayList.map((opp) => (
            <div
              key={opp.id}
              className="neura-card p-5 hover:border-[#347EFF] transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="neura-badge text-[9px]">
                    {opp.recommendation_type}
                  </span>
                  <span className="font-serif font-bold text-sm text-[#10213F]">
                    {opp.solution_name || opp.product_name}
                  </span>
                  <span className="text-xs font-bold text-[#347EFF]">• Match {opp.confidence_score}%</span>
                </div>

                <div className="text-xs text-[#667A9E] flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-[#667A9E]" />
                  <strong className="text-[#10213F]">{opp.customer_name}</strong>
                  <span>({opp.customer_industry})</span>
                  <span>•</span>
                  <span>Stage: <strong className="text-[#347EFF]">{opp.status}</strong></span>
                </div>

                <p className="text-xs text-[#667A9E] bg-[#F6F8FF] p-3 rounded-xl border border-[#EEF3FF] leading-relaxed">
                  {opp.explanation}
                </p>
              </div>

              {/* Value and Actions */}
              <div className="flex flex-col md:items-end gap-2.5 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] text-[#667A9E] font-semibold uppercase">Estimated Deal</span>
                  <div className="text-lg font-serif font-bold text-[#10213F]">
                    ₹{(opp.estimated_value / 100000).toFixed(2)} Lakhs
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {opp.status in { Detected: 1, Assigned: 1 } && (
                    <>
                      <button
                        onClick={() => handleQuickAccept(opp.id)}
                        className="neura-btn-accent px-4 py-1.5 text-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleQuickDecline(opp.id)}
                        className="neura-btn-secondary px-4 py-1.5 text-xs text-[#D95757]"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => handleOpenActionModal(opp)}
                    className="neura-btn-primary px-4 py-1.5 text-xs"
                  >
                    <span>Update Progress</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Action Modal */}
      {activeOpp && (
        <div className="fixed inset-0 z-50 bg-[#10213F]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-50">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-[#DCE4F2] p-6 sm:p-8 space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-[#DCE4F2] pb-3">
              <div>
                <h3 className="font-serif font-bold text-[#10213F] text-lg">
                  Update Lead: {activeOpp.solution_name || activeOpp.product_name}
                </h3>
                <div className="text-xs text-[#667A9E] mt-0.5">{activeOpp.customer_name}</div>
              </div>
              <button onClick={() => setActiveOpp(null)} className="text-[#667A9E] hover:text-[#10213F] text-sm font-bold">✕</button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase mb-1">
                  Lifecycle Stage
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-semibold outline-none"
                >
                  <option value="Accepted">Accepted (Active Lead)</option>
                  <option value="Contacted">Contacted Decision Maker</option>
                  <option value="Proposal Sent">Proposal / Quotation Sent</option>
                  <option value="Negotiation">Commercial Negotiation</option>
                  <option value="Won">Deal Won (Order Closed!)</option>
                  <option value="Lost">Deal Lost</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase mb-1">
                  Schedule Follow-up Date
                </label>
                <input
                  type="date"
                  value={modalDate}
                  onChange={(e) => setModalDate(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase mb-1">
                  Discussion Note / Action Log
                </label>
                <textarea
                  rows={3}
                  placeholder="Record customer reaction, quotation details, timeline..."
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  className="w-full p-3 text-xs bg-[#F6F8FF] border border-[#DCE4F2] rounded-xl text-[#10213F] outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#DCE4F2]">
              <button
                onClick={() => setActiveOpp(null)}
                className="neura-btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveModal}
                disabled={isUpdating}
                className="neura-btn-primary text-xs disabled:opacity-50"
              >
                {isUpdating ? "Saving..." : "Save Progress"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
