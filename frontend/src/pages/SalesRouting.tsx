import React, { useState, useEffect } from "react";
import {
  Users,
  Compass,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Layers,
  Zap,
  Building2,
  DollarSign
} from "lucide-react";
import { api } from "../services/api";
import { Opportunity, SalesRepresentative } from "../types";
import { useRole } from "../context/RoleContext";

export const SalesRouting: React.FC = () => {
  const { currentUserName, showToast } = useRole();

  const [teamWorkload, setTeamWorkload] = useState<any[]>([]);
  const [unassignedData, setUnassignedData] = useState<{
    unassigned_count: number;
    overdue_count: number;
    unassigned_opportunities: Opportunity[];
    overdue_opportunities: Opportunity[];
  } | null>(null);

  const [salesReps, setSalesReps] = useState<SalesRepresentative[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"workload" | "unassigned" | "overdue">("workload");

  // Routing inspection modal
  const [inspectOpp, setInspectOpp] = useState<Opportunity | null>(null);
  const [routingCalc, setRoutingCalc] = useState<any | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Manual reassign override modal
  const [overrideRepId, setOverrideRepId] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.getTeamWorkload(),
      api.getUnassignedAndOverdue(),
      api.getSalesReps()
    ])
      .then(([workload, unassigned, reps]) => {
        setTeamWorkload(workload);
        setUnassignedData(unassigned);
        setSalesReps(reps);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInspectRouting = async (opp: Opportunity) => {
    setInspectOpp(opp);
    setIsCalculating(true);
    setOverrideRepId(opp.assigned_rep_id || "");
    try {
      const calc = await api.calculateOptimalRouting(opp.id);
      setRoutingCalc(calc);
    } catch (err: any) {
      showToast(err.message || "Routing calculation failed", "error");
    } finally {
      setIsCalculating(false);
    }
  };

  const handleApplyRouting = async (repId: string, reasonText: string) => {
    if (!inspectOpp) return;
    try {
      await api.assignOpportunity(inspectOpp.id, {
        assigned_rep_id: repId,
        assigned_by: currentUserName,
        reason: reasonText || "Manager assignment override"
      });
      showToast(`Assigned opportunity to representative successfully!`, "success");
      setInspectOpp(null);
      fetchData();
    } catch (err: any) {
      showToast(err.message || "Assignment failed", "error");
    }
  };

  const handleAutoRouteAll = async () => {
    try {
      const res = await api.autoRouteAll();
      showToast(res.message, "success");
      fetchData();
    } catch (err: any) {
      showToast(err.message || "Auto-route failed", "error");
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Automated Sales Routing
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Intelligent sales routing & <span className="serif-italic-accent">opportunity dispatch.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Deterministic workload-balanced assignment engine aligning category expertise, geographic proximity, and solution collaboration.
          </p>
        </div>

        <button
          onClick={handleAutoRouteAll}
          className="neura-btn-accent text-xs"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Auto-Route All Pending ({unassignedData?.unassigned_count || 0})</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#DCE4F2] text-xs font-semibold gap-6">
        <button
          onClick={() => setActiveTab("workload")}
          className={`pb-3 flex items-center gap-2 transition-colors relative ${
            activeTab === "workload" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Team Workload & Capacity ({teamWorkload.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("unassigned")}
          className={`pb-3 flex items-center gap-2 transition-colors relative ${
            activeTab === "unassigned" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <AlertCircle className="w-4 h-4 text-[#D99A32]" />
          <span>Unassigned Queue ({unassignedData?.unassigned_count || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab("overdue")}
          className={`pb-3 flex items-center gap-2 transition-colors relative ${
            activeTab === "overdue" ? "text-[#347EFF] border-b-2 border-[#347EFF]" : "text-[#667A9E] hover:text-[#10213F]"
          }`}
        >
          <Clock className="w-4 h-4 text-[#D95757]" />
          <span>Overdue Escalations ({unassignedData?.overdue_count || 0})</span>
        </button>
      </div>

      {/* Tab 1: Sales Team Workload */}
      {activeTab === "workload" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teamWorkload.map((r) => (
            <div key={r.rep_id} className="neura-card p-5 space-y-3.5 hover:border-[#347EFF] transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-serif font-bold text-[#10213F] text-base">{r.rep_name}</h4>
                  <div className="text-[11px] text-[#667A9E] mt-0.5">{r.division_name} • {r.region} Region</div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  r.availability_status === "Available"
                    ? "bg-[#EAF1FF] text-[#347EFF] border border-[#DCE4F2]"
                    : r.availability_status === "Busy"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}>
                  {r.availability_status}
                </span>
              </div>

              <div className="p-3 bg-[#F6F8FF] rounded-xl text-xs text-[#667A9E] border border-[#EEF3FF]">
                <div>Specialization: <strong className="text-[#10213F]">{r.expertise}</strong></div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#EEF3FF]">
                <div>
                  <span className="text-[#667A9E] text-[10px] uppercase font-semibold">Active Leads</span>
                  <div className="font-bold text-[#10213F] text-sm">{r.active_opp_count}</div>
                </div>
                <div>
                  <span className="text-[#667A9E] text-[10px] uppercase font-semibold">Pipeline Value</span>
                  <div className="font-serif font-bold text-[#10213F] text-sm">₹{(r.pipeline_value / 100000).toFixed(1)} L</div>
                </div>
                <div>
                  <span className="text-[#667A9E] text-[10px] uppercase font-semibold">Won Revenue</span>
                  <div className="font-serif font-bold text-emerald-700 text-sm">₹{(r.won_revenue / 100000).toFixed(1)} L</div>
                </div>
                <div>
                  <span className="text-[#667A9E] text-[10px] uppercase font-semibold">Attainment</span>
                  <div className="font-bold text-[#347EFF] text-sm">{r.quota_attainment_pct}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Unassigned Queue */}
      {activeTab === "unassigned" && (
        <div className="neura-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#667A9E]">
              <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
                <tr>
                  <th className="py-3 px-5">Recommendation</th>
                  <th className="py-3 px-5">Account</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5">Value</th>
                  <th className="py-3 px-5">AI Match</th>
                  <th className="py-3 px-5">Required Practice</th>
                  <th className="py-3 px-5 text-right">Dispatch Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3FF]">
                {unassignedData?.unassigned_opportunities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-[#667A9E]">
                      All opportunities assigned. Dispatch queue is clear!
                    </td>
                  </tr>
                ) : (
                  unassignedData?.unassigned_opportunities.map((opp) => (
                    <tr key={opp.id} className="hover:bg-[#F6F8FF] transition-colors">
                      <td className="py-3.5 px-5 font-bold text-[#10213F]">{opp.solution_name || opp.product_name}</td>
                      <td className="py-3.5 px-5 text-[#10213F]">{opp.customer_name}</td>
                      <td className="py-3.5 px-5">
                        <span className="neura-badge text-[9px]">{opp.recommendation_type}</span>
                      </td>
                      <td className="py-3.5 px-5 font-serif font-bold text-[#10213F]">₹{(opp.estimated_value / 100000).toFixed(2)} L</td>
                      <td className="py-3.5 px-5 font-bold text-[#347EFF]">{opp.confidence_score}%</td>
                      <td className="py-3.5 px-5 text-[#667A9E]">{opp.division_name}</td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleInspectRouting(opp)}
                          className="neura-btn-primary px-3.5 py-1 text-xs"
                        >
                          Calculate & Route
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Overdue Escalations */}
      {activeTab === "overdue" && (
        <div className="neura-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#667A9E]">
              <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
                <tr>
                  <th className="py-3 px-5">Deal ID</th>
                  <th className="py-3 px-5">Recommendation</th>
                  <th className="py-3 px-5">Account</th>
                  <th className="py-3 px-5">Current Rep</th>
                  <th className="py-3 px-5">Value</th>
                  <th className="py-3 px-5">Detected Date</th>
                  <th className="py-3 px-5 text-right">Manager Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3FF]">
                {unassignedData?.overdue_opportunities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-[#667A9E]">
                      No overdue opportunities. All active leads are engaged within SLA!
                    </td>
                  </tr>
                ) : (
                  unassignedData?.overdue_opportunities.map((opp) => (
                    <tr key={opp.id} className="hover:bg-[#F6F8FF] transition-colors">
                      <td className="py-3.5 px-5 font-mono text-[#667A9E]">{opp.id}</td>
                      <td className="py-3.5 px-5 font-bold text-[#10213F]">{opp.solution_name || opp.product_name}</td>
                      <td className="py-3.5 px-5 text-[#10213F]">{opp.customer_name}</td>
                      <td className="py-3.5 px-5 font-semibold text-[#10213F]">{opp.rep_name}</td>
                      <td className="py-3.5 px-5 font-serif font-bold text-[#10213F]">₹{(opp.estimated_value / 100000).toFixed(2)} L</td>
                      <td className="py-3.5 px-5 text-[#667A9E]">{new Date(opp.created_at).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleInspectRouting(opp)}
                          className="neura-btn-secondary px-3.5 py-1 text-xs"
                        >
                          Reassign Lead
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Routing Calculation & Assignment Modal */}
      {inspectOpp && (
        <div className="fixed inset-0 z-50 bg-[#10213F]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#DCE4F2] p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-[#DCE4F2] pb-3">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#10213F]">
                  Intelligent Routing Recommendation
                </h3>
                <div className="text-xs text-[#667A9E] mt-0.5">
                  Opportunity: <strong>{inspectOpp.solution_name || inspectOpp.product_name}</strong> for {inspectOpp.customer_name}
                </div>
              </div>
              <button onClick={() => setInspectOpp(null)} className="text-[#667A9E] hover:text-[#10213F] text-sm font-bold p-1">
                ✕
              </button>
            </div>

            {/* AI Calculated Recommendation */}
            {isCalculating || !routingCalc ? (
              <div className="py-16 text-center text-[#667A9E]">
                <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                Evaluating regional proximity, active load, and domain expertise...
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#EEF3FF]/70 border border-[#DCE4F2] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#347EFF] uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#347EFF]" />
                      Optimal Recommended Assignee
                    </span>
                    <span className="text-xs font-serif font-bold text-[#10213F]">
                      Score: {routingCalc.score?.toFixed(1)} / 100
                    </span>
                  </div>
                  <div className="text-base font-serif font-bold text-[#10213F]">{routingCalc.rep_name}</div>
                  <p className="text-xs text-[#10213F] leading-relaxed">
                    {routingCalc.reason}
                  </p>
                </div>

                {/* Candidate Comparison Table */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-[#10213F] uppercase tracking-wider">
                    Candidate Evaluation Breakdown
                  </span>
                  <div className="border border-[#DCE4F2] rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-[#EEF3FF]/70 text-[#10213F] border-b border-[#DCE4F2]">
                        <tr>
                          <th className="py-2 px-3">Sales Rep</th>
                          <th className="py-2 px-3">Region</th>
                          <th className="py-2 px-3">Active Opps</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3 text-right">Routing Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3FF]">
                        {routingCalc.ranked_candidates?.map((c: any, i: number) => (
                          <tr key={c.rep_id} className={i === 0 ? "bg-[#EAF1FF]/40 font-semibold" : ""}>
                            <td className="py-2 px-3 text-[#10213F]">{c.rep_name}</td>
                            <td className="py-2 px-3 text-[#667A9E]">{c.region}</td>
                            <td className="py-2 px-3 text-[#667A9E]">{c.active_opps}</td>
                            <td className="py-2 px-3 text-[#667A9E]">{c.status}</td>
                            <td className="py-2 px-3 text-right font-bold text-[#347EFF]">{c.score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Manual Override Option */}
                <div className="p-4 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] space-y-2">
                  <span className="text-[11px] font-bold text-[#10213F] uppercase tracking-wider">
                    Manual Assignment Override
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={overrideRepId}
                      onChange={(e) => setOverrideRepId(e.target.value)}
                      className="text-xs py-2 px-3 bg-white border border-[#DCE4F2] rounded-full text-[#10213F]"
                    >
                      <option value="">Select salesperson...</option>
                      {salesReps.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.division_name || r.division_id})
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Reason for override..."
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      className="text-xs py-2 px-3 bg-white border border-[#DCE4F2] rounded-full text-[#10213F]"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setInspectOpp(null)}
                    className="neura-btn-secondary text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleApplyRouting(overrideRepId || routingCalc.rep_id, overrideReason || routingCalc.reason)}
                    className="neura-btn-primary text-xs"
                  >
                    Confirm Assignment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
