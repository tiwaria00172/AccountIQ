import React, { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  ShieldCheck,
  RefreshCw,
  Database,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Download,
  Info
} from "lucide-react";
import { api } from "../services/api";
import { DataQualityIssue } from "../types";
import { useRole } from "../context/RoleContext";

export const Settings: React.FC = () => {
  const { showToast } = useRole();
  const [dataQuality, setDataQuality] = useState<{
    total_issues_detected: number;
    resolved_count: number;
    cleanliness_score: number;
    issues: DataQualityIssue[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [isReseeding, setIsReseeding] = useState(false);

  const fetchQualityReport = () => {
    setLoading(true);
    api.getDataQualityReport()
      .then(setDataQuality)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQualityReport();
  }, []);

  const handleReseed = async () => {
    if (!window.confirm("Are you sure you want to reseed the synthetic database? All modified statuses will be restored to clean baseline.")) {
      return;
    }
    try {
      setIsReseeding(true);
      const res = await api.triggerReseed();
      showToast(res.message, "success");
      fetchQualityReport();
    } catch (err: any) {
      showToast(err.message || "Failed to reseed database", "error");
    } finally {
      setIsReseeding(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Data Governance & Maintenance
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Data quality, governance & <span className="serif-italic-accent">system reset.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Automated duplicate detection, benchmark IT budget imputation, customer normalization logs, and synthetic data reset.
          </p>
        </div>

        <button
          onClick={handleReseed}
          disabled={isReseeding}
          className="neura-btn-secondary text-xs text-[#D95757] hover:border-[#D95757] hover:text-[#D95757]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isReseeding ? "animate-spin" : ""}`} />
          <span>{isReseeding ? "Reseeding Database..." : "Reset Synthetic Database"}</span>
        </button>
      </div>

      {/* Cleanliness Index KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="neura-card p-5">
          <div className="text-[11px] font-medium text-[#667A9E]">Data Cleanliness Index</div>
          <div className="text-2xl font-serif font-bold text-emerald-700 mt-1">
            {dataQuality?.cleanliness_score || 100}%
          </div>
          <span className="text-[10px] text-[#667A9E]">All detected anomalies normalized</span>
        </div>

        <div className="neura-card p-5">
          <div className="text-[11px] font-medium text-[#667A9E]">Quality Issues Addressed</div>
          <div className="text-2xl font-serif font-bold text-[#10213F] mt-1">
            {dataQuality?.resolved_count || 0} / {dataQuality?.total_issues_detected || 0}
          </div>
          <span className="text-[10px] text-[#667A9E]">Deduplication & imputation logs</span>
        </div>

        <div className="neura-card p-5">
          <div className="text-[11px] font-medium text-[#667A9E]">Local CSV Datasets</div>
          <div className="text-2xl font-serif font-bold text-[#347EFF] mt-1">6 Files</div>
          <span className="text-[10px] text-[#667A9E]">Synced in data/*.csv</span>
        </div>
      </div>

      {/* Data Quality Anomaly Log Table */}
      <div className="neura-card overflow-hidden">
        <div className="p-6 border-b border-[#DCE4F2] bg-[#EEF3FF]/40">
          <h3 className="text-xs font-bold text-[#10213F] uppercase tracking-wider">
            Automated Cleaning & Normalization Audit Trail
          </h3>
          <p className="text-[11px] text-[#667A9E] mt-0.5">
            Demonstration of real-world distributor data challenges and automated standardization
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#667A9E]">
            <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
              <tr>
                <th className="py-3 px-5">Issue Type</th>
                <th className="py-3 px-5">Entity ID</th>
                <th className="py-3 px-5">Original Input</th>
                <th className="py-3 px-5">Cleaned & Normalized Value</th>
                <th className="py-3 px-5">Remediation Action</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FF]">
              {loading || !dataQuality ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-[#667A9E]">Loading audit log...</td>
                </tr>
              ) : (
                dataQuality.issues.map((iss) => (
                  <tr key={iss.id} className="hover:bg-[#F6F8FF]">
                    <td className="py-3.5 px-5 font-bold text-[#10213F]">{iss.issue_type}</td>
                    <td className="py-3.5 px-5 font-mono text-[#667A9E]">{iss.entity_id}</td>
                    <td className="py-3.5 px-5 font-mono text-red-700 text-[11px] bg-red-50/50 p-2 rounded-lg">
                      {iss.original_value}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-emerald-800 text-[11px] bg-emerald-50/50 p-2 rounded-lg font-semibold">
                      {iss.cleaned_value}
                    </td>
                    <td className="py-3.5 px-5 text-[#667A9E] text-[11px] max-w-xs">{iss.description}</td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Resolved
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synthetic Dataset Export References */}
      <div className="neura-card p-6 sm:p-8 space-y-4">
        <h3 className="text-sm font-bold text-[#10213F] uppercase tracking-wider flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-[#347EFF]" />
          Synced Local Datasets (data/ Directory)
        </h3>
        <p className="text-xs text-[#667A9E]">
          The following standard CSV datasets are generated and persisted locally for data portability:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1 text-xs">
          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">customers.csv</div>
              <div className="text-[10px] text-[#667A9E]">150 enterprise customer accounts</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>

          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">products.csv</div>
              <div className="text-[10px] text-[#667A9E]">35 products across 6 divisions</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>

          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">purchases.csv</div>
              <div className="text-[10px] text-[#667A9E]">~1,500 historical order records</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>

          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">interactions.csv</div>
              <div className="text-[10px] text-[#667A9E]">500 interactions & detected intents</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>

          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">business_signals.csv</div>
              <div className="text-[10px] text-[#667A9E]">150 expansion & security signals</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>

          <div className="p-3.5 bg-[#F6F8FF] rounded-2xl border border-[#EEF3FF] flex items-center justify-between">
            <div>
              <div className="font-bold text-[#10213F]">pilot_metrics.csv</div>
              <div className="text-[10px] text-[#667A9E]">10 pilot KPIs with month 1-6 trends</div>
            </div>
            <span className="font-mono text-[#667A9E] text-xs">data/</span>
          </div>
        </div>
      </div>
    </div>
  );
};
