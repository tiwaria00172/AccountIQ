import React, { useState, useEffect } from "react";
import {
  Target,
  Award,
  TrendingUp,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Building2
} from "lucide-react";
import {
  LineChart, Line, ResponsiveContainer, Tooltip
} from "recharts";
import { api } from "../services/api";
import { PilotMetric, PilotTimeline } from "../types";

export const PilotPerformance: React.FC = () => {
  const [metrics, setMetrics] = useState<PilotMetric[]>([]);
  const [timeline, setTimeline] = useState<PilotTimeline | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getPilotMetrics(),
      api.getPilotTimeline()
    ])
      .then(([m, t]) => {
        setMetrics(m);
        setTimeline(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !timeline) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Pilot Proof-of-Concept
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Six-month pilot & <span className="serif-italic-accent">impact governance.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Objective measurement framework proving customer wallet-share growth, sales cycle compression, and field adoption velocity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="neura-badge text-[10px]">
            Scale Recommended
          </span>
        </div>
      </div>

      {/* Mandatory Illustrative Modeling Disclaimer Callout */}
      <div className="p-4 rounded-2xl bg-[#EEF3FF] border border-[#DCE4F2] text-xs text-[#10213F] flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-[#347EFF] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-semibold text-[#10213F]">Illustrative Evaluation Notice:</strong> All pre-pilot baselines, targets, and simulated monthly trends are modeling assumptions developed for the hackathon evaluation of Creative Newtech's Problem Statement 1. They reflect simulated demonstration behavior rather than audited historical corporate financials.
        </div>
      </div>

      {/* Decision Framework Box */}
      <div className="neura-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCE4F2] pb-4">
          <div>
            <h3 className="text-sm font-bold text-[#10213F] uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#347EFF]" />
              Executive Scale / Modify / Stop Decision Framework
            </h3>
            <p className="text-xs text-[#667A9E] mt-0.5">Month 6 steering committee gating criteria</p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200">
            {timeline.decision_framework.recommendation} Criteria Met
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {timeline.decision_framework.scale_criteria.map((c, idx) => (
            <div key={idx} className="p-4 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] space-y-1.5">
              <div className="text-[11px] font-semibold text-[#667A9E]">{c.metric}</div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#667A9E]">Threshold: {c.threshold}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {c.achieved}
                </span>
              </div>
              <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 pt-1">
                <Check className="w-3 h-3" /> Hurdle Passed
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#10213F] bg-[#EEF3FF]/60 p-4 rounded-xl border border-[#DCE4F2] leading-relaxed">
          <strong className="text-[#10213F]">Strategic Recommendation:</strong> {timeline.decision_framework.justification}
        </p>
      </div>

      {/* Horizontal 6-Month Roadmap Timeline */}
      <div className="neura-card p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#DCE4F2] pb-4">
          <h3 className="text-sm font-bold text-[#10213F] uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#347EFF]" />
            Six-Month Phased Implementation Roadmap
          </h3>
          <p className="text-xs text-[#667A9E] mt-0.5">Staged deployment from data ingestion to multi-division bundling and commercial review</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {timeline.phases.map((p) => (
            <div
              key={p.month}
              className={`p-5 rounded-2xl border flex flex-col justify-between space-y-3.5 transition-all ${
                p.status === "Completed"
                  ? "bg-[#F6F8FF] border-[#DCE4F2]"
                  : "bg-white border-[#347EFF] shadow-xs"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#10213F] border border-[#DCE4F2] uppercase">
                    Month {p.month}
                  </span>
                  <span className={`text-[10px] font-bold ${
                    p.status === "Completed" ? "text-emerald-700" : "text-[#347EFF]"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <h4 className="font-serif font-bold text-[#10213F] text-sm">{p.name}</h4>
                <p className="text-xs text-[#667A9E] leading-relaxed">{p.focus}</p>
              </div>

              <div className="pt-2.5 border-t border-[#DCE4F2]/60 space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#667A9E]">Key Deliverables:</span>
                <ul className="text-[11px] text-[#667A9E] space-y-1 list-disc list-inside">
                  {p.key_deliverables.map((d, i) => (
                    <li key={i} className="line-clamp-2">{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 10 Core KPIs Table with Sparklines */}
      <div className="neura-card overflow-hidden">
        <div className="p-6 border-b border-[#DCE4F2] bg-[#EEF3FF]/40">
          <h3 className="text-sm font-bold text-[#10213F]">Quantitative Pilot Performance (10 Core KPIs)</h3>
          <p className="text-xs text-[#667A9E] mt-0.5">Month-over-month progression against pilot targets</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#667A9E]">
            <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
              <tr>
                <th className="py-3 px-5">Metric Name & Purpose</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Baseline</th>
                <th className="py-3 px-5">6M Target</th>
                <th className="py-3 px-5">Current</th>
                <th className="py-3 px-5">% Lift</th>
                <th className="py-3 px-5 w-36">6M Trend</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FF]">
              {metrics.map((m) => {
                const chartData = (m.month_trends || []).map((v, idx) => ({ month: `M${idx + 1}`, value: v }));
                return (
                  <tr key={m.id} className="hover:bg-[#F6F8FF] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-[#10213F]">{m.metric_name}</div>
                      <div className="text-[11px] text-[#667A9E] font-normal leading-tight max-w-sm mt-0.5">
                        {m.description}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="neura-badge text-[9px]">
                        {m.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#667A9E]">
                      {m.baseline_value} {m.unit}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#10213F]">
                      {m.target_value} {m.unit}
                    </td>
                    <td className="py-3.5 px-5 font-serif font-bold text-[#10213F] text-sm">
                      {m.current_value} {m.unit}
                    </td>
                    <td className="py-3.5 px-5 font-bold text-emerald-700">
                      +{m.pct_improvement}%
                    </td>
                    <td className="py-3.5 px-5 w-36">
                      <div className="h-7 w-28">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData}>
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke="#347EFF"
                              strokeWidth={2}
                              dot={false}
                            />
                            <Tooltip content={() => null} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF1FF] text-[#347EFF]">
                        {m.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
