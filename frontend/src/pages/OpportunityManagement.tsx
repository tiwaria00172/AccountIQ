import React, { useState, useEffect } from "react";
import {
  GitBranch,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  User,
  MessageSquare,
  History,
  Calendar,
  DollarSign,
  Building2,
  SlidersHorizontal,
  ChevronRight
} from "lucide-react";
import { api } from "../services/api";
import { Opportunity, SalesRepresentative, Division } from "../types";
import { useRole } from "../context/RoleContext";

const STAGES = [
  "Detected",
  "Assigned",
  "Accepted",
  "Contacted",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost"
];

export const OpportunityManagement: React.FC = () => {
  const { currentUserName, showToast } = useRole();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [salesReps, setSalesReps] = useState<SalesRepresentative[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");

  // Filters
  const [selectedDivision, setSelectedDivision] = useState("All");

  // Modal State
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newFollowUp, setNewFollowUp] = useState("");
  const [lossReason, setLossReason] = useState("");
  const [reassignRepId, setReassignRepId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchOpps = () => {
    setLoading(true);
    api.getOpportunities({
      division_id: selectedDivision !== "All" ? selectedDivision : undefined,
      limit: 100
    })
      .then((data) => {
        setOpportunities(data.opportunities);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOpps();
    api.getSalesReps().then(setSalesReps).catch(console.error);
    api.getDivisions().then(setDivisions).catch(console.error);
  }, [selectedDivision]);

  const handleOpenModal = (opp: Opportunity) => {
    setSelectedOpp(opp);
    setNewStatus(opp.status);
    setNewFollowUp(opp.next_follow_up_date || "");
    setLossReason(opp.loss_reason || "");
    setReassignRepId(opp.assigned_rep_id || "");
    setNewNote("");
  };

  const handleUpdateOpportunity = async () => {
    if (!selectedOpp) return;
    try {
      setIsSubmitting(true);
      const updated = await api.updateOpportunity(selectedOpp.id, {
        status: newStatus !== selectedOpp.status ? newStatus : undefined,
        assigned_rep_id: reassignRepId !== selectedOpp.assigned_rep_id ? reassignRepId : undefined,
        next_follow_up_date: newFollowUp || undefined,
        loss_reason: newStatus === "Lost" ? lossReason : undefined,
        notes: newNote ? newNote : undefined,
        changed_by: currentUserName
      });

      showToast(`Updated opportunity ${selectedOpp.id} to stage ${updated.status}`, "success");
      setSelectedOpp(null);
      fetchOpps();
    } catch (err: any) {
      showToast(err.message || "Failed to update opportunity", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Sales Opportunity Lifecycle
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Sales pipeline & <span className="serif-italic-accent">deal lifecycle.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Track deals from automated AI detection through quote presentation, executive negotiation, and revenue booking.
          </p>
        </div>

        {/* View Switcher & Division Filter */}
        <div className="flex items-center gap-3">
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="text-xs py-2 px-3.5 bg-white border border-[#DCE4F2] rounded-full text-[#10213F] font-medium outline-none shadow-2xs"
          >
            <option value="All">All Divisions</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <div className="flex items-center bg-white border border-[#DCE4F2] rounded-full p-1 shadow-2xs text-xs">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1 font-semibold rounded-full transition-colors ${
                viewMode === "kanban" ? "bg-[#10213F] text-white" : "text-[#667A9E] hover:text-[#10213F]"
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-1 font-semibold rounded-full transition-colors ${
                viewMode === "table" ? "bg-[#10213F] text-white" : "text-[#667A9E] hover:text-[#10213F]"
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {STAGES.map((stage) => {
            const stageOpps = opportunities.filter((o) => o.status === stage);
            const stageValue = stageOpps.reduce((sum, o) => sum + o.estimated_value, 0);

            return (
              <div
                key={stage}
                className="w-72 shrink-0 bg-[#EEF3FF]/50 rounded-2xl p-3.5 border border-[#DCE4F2] flex flex-col max-h-[75vh]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#DCE4F2]">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#347EFF]" />
                    <span className="text-xs font-bold text-[#10213F]">{stage}</span>
                    <span className="text-[10px] px-2 py-0.2 bg-white rounded-full font-bold text-[#667A9E] border border-[#DCE4F2]">
                      {stageOpps.length}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[#667A9E]">
                    ₹{(stageValue / 100000).toFixed(1)} L
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {stageOpps.length === 0 ? (
                    <div className="text-center py-10 text-[11px] text-[#667A9E]">
                      No deals in this stage
                    </div>
                  ) : (
                    stageOpps.map((opp) => (
                      <div
                        key={opp.id}
                        onClick={() => handleOpenModal(opp)}
                        className="neura-card p-4 hover:border-[#347EFF] transition-all cursor-pointer space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="neura-badge text-[9px]">
                            {opp.recommendation_type}
                          </span>
                          <span className="text-[10px] font-serif font-bold text-[#347EFF]">
                            {opp.confidence_score}%
                          </span>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-[#10213F] line-clamp-1">
                            {opp.solution_name || opp.product_name}
                          </h4>
                          <div className="text-[11px] text-[#667A9E] truncate flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3 h-3 text-[#667A9E] shrink-0" />
                            <span>{opp.customer_name}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#EEF3FF] text-[11px]">
                          <span className="font-serif font-bold text-[#10213F]">
                            ₹{(opp.estimated_value / 100000).toFixed(2)} L
                          </span>
                          <span className="text-[#667A9E] text-[10px] truncate max-w-[100px]">
                            {opp.rep_name}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="neura-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#667A9E]">
              <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
                <tr>
                  <th className="py-3 px-5">Deal ID</th>
                  <th className="py-3 px-5">Customer Account</th>
                  <th className="py-3 px-5">Recommendation</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5">Estimated Value</th>
                  <th className="py-3 px-5">AI Match</th>
                  <th className="py-3 px-5">Assigned Lead</th>
                  <th className="py-3 px-5">Current Stage</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3FF]">
                {opportunities.map((opp) => (
                  <tr key={opp.id} className="hover:bg-[#F6F8FF] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-[#667A9E]">{opp.id}</td>
                    <td className="py-3.5 px-5 font-bold text-[#10213F]">{opp.customer_name}</td>
                    <td className="py-3.5 px-5 text-[#10213F]">{opp.solution_name || opp.product_name}</td>
                    <td className="py-3.5 px-5">
                      <span className="neura-badge text-[9px]">{opp.recommendation_type}</span>
                    </td>
                    <td className="py-3.5 px-5 font-serif font-bold text-[#10213F]">
                      ₹{(opp.estimated_value / 100000).toFixed(2)} L
                    </td>
                    <td className="py-3.5 px-5 font-bold text-[#347EFF]">{opp.confidence_score}%</td>
                    <td className="py-3.5 px-5 text-[#10213F]">{opp.rep_name}</td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAF1FF] text-[#347EFF]">
                        {opp.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleOpenModal(opp)}
                        className="text-xs font-semibold text-[#347EFF] hover:text-[#2466E8]"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Opportunity Management & Audit Trail Modal */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 bg-[#10213F]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#DCE4F2] p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-[#DCE4F2] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#667A9E]">{selectedOpp.id}</span>
                  <span className="neura-badge text-[9px]">{selectedOpp.recommendation_type}</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-[#10213F] mt-1">
                  {selectedOpp.solution_name || selectedOpp.product_name}
                </h3>
                <div className="text-xs text-[#667A9E] mt-0.5">
                  Account: <strong className="text-[#10213F]">{selectedOpp.customer_name}</strong> • Practice: {selectedOpp.division_name}
                </div>
              </div>
              <button
                onClick={() => setSelectedOpp(null)}
                className="text-[#667A9E] hover:text-[#10213F] text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Quick Actions & Status Progression */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase tracking-wider mb-1.5">
                  Update Stage
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-semibold outline-none focus:border-[#347EFF]"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase tracking-wider mb-1.5">
                  Assigned Sales Representative
                </label>
                <select
                  value={reassignRepId}
                  onChange={(e) => setReassignRepId(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] font-semibold outline-none focus:border-[#347EFF]"
                >
                  {salesReps.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.region} Region • {r.active_opportunity_count} opps)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10213F] uppercase tracking-wider mb-1.5">
                  Next Follow-up Date
                </label>
                <input
                  type="date"
                  value={newFollowUp}
                  onChange={(e) => setNewFollowUp(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#F6F8FF] border border-[#DCE4F2] rounded-full text-[#10213F] outline-none"
                />
              </div>

              {newStatus === "Lost" && (
                <div>
                  <label className="block text-xs font-bold text-[#D95757] uppercase tracking-wider mb-1.5">
                    Loss Reason
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Competitor pricing, postponed budget..."
                    value={lossReason}
                    onChange={(e) => setLossReason(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-red-50/50 border border-red-200 rounded-full text-red-900 outline-none"
                  />
                </div>
              )}
            </div>

            {/* Add New Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#10213F] uppercase tracking-wider">
                Add Interaction Log / Client Discussion Note
              </label>
              <textarea
                rows={2}
                placeholder="Log customer response, quotation feedback, technical notes..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full p-3 text-xs bg-[#F6F8FF] border border-[#DCE4F2] rounded-xl focus:outline-none focus:border-[#347EFF] text-[#10213F]"
              />
            </div>

            {/* Audit Trail */}
            <div className="space-y-2 pt-2 border-t border-[#DCE4F2]">
              <span className="text-[11px] font-bold text-[#10213F] uppercase tracking-wider">
                Audit Trail ({selectedOpp.history?.length || 0})
              </span>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1 text-xs">
                {selectedOpp.notes?.map((n) => (
                  <div key={n.id} className="p-2.5 bg-[#EEF3FF]/70 rounded-xl border border-[#DCE4F2] text-xs space-y-0.5">
                    <div className="flex items-center justify-between text-[#667A9E] text-[10px]">
                      <span className="font-bold text-[#10213F]">{n.author_name}</span>
                      <span>{new Date(n.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[#10213F] text-[11px]">{n.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DCE4F2]">
              <button
                onClick={() => setSelectedOpp(null)}
                className="neura-btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateOpportunity}
                disabled={isSubmitting}
                className="neura-btn-primary text-xs disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
