import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  ChevronDown,
  User,
  SlidersHorizontal,
  Layers,
  ArrowUpRight
} from "lucide-react";
import { useRole } from "../context/RoleContext";
import { api } from "../services/api";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Overview" },
  { path: "/customers", label: "Customers" },
  { path: "/opportunities", label: "AI Opportunities", badge: "AI" },
  { path: "/opportunities/manage", label: "Sales Pipeline" },
  { path: "/routing", label: "Sales Routing" },
  { path: "/my-work", label: "My Workspace" },
  { path: "/analytics", label: "Analytics" },
  { path: "/pilot", label: "Pilot Performance", badge: "Pilot" },
  { path: "/settings", label: "Data & Quality" },
];

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const {
    currentRole,
    currentRepId,
    currentUserName,
    availableRoles,
    setRole,
    setCurrentRepId,
    toasts,
    showToast,
    removeToast
  } = useRole();

  const [isRegenerating, setIsRegenerating] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const handleRegenerate = async () => {
    try {
      setIsRegenerating(true);
      const res = await api.triggerGenerateRecommendations();
      showToast(`AI engine refreshed ${res.generated_count} cross-sell & solution opportunities!`, "success");
    } catch (err: any) {
      showToast(err.message || "Failed to regenerate recommendations", "error");
    } finally {
      setIsRegenerating(false);
    }
  };

  const repRole = availableRoles.find((r) => r.role_id === "sales_rep");

  return (
    <div className="min-h-screen bg-[#F6F8FF] text-[#10213F] font-sans antialiased flex flex-col">
      {/* Toast Notifications Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border text-sm transition-all animate-in slide-in-from-top-2 backdrop-blur-md ${
              t.type === "success"
                ? "bg-white/95 border-[#269C68]/30 text-[#10213F]"
                : t.type === "error"
                ? "bg-white/95 border-[#D95757]/30 text-[#10213F]"
                : "bg-white/95 border-[#347EFF]/30 text-[#10213F]"
            }`}
          >
            {t.type === "success" && <CheckCircle2 className="w-4 h-4 text-[#269C68] shrink-0 mt-0.5" />}
            {t.type === "error" && <AlertCircle className="w-4 h-4 text-[#D95757] shrink-0 mt-0.5" />}
            {t.type === "info" && <Info className="w-4 h-4 text-[#347EFF] shrink-0 mt-0.5" />}
            <div className="flex-1 text-xs font-medium text-[#10213F]">{t.message}</div>
            <button onClick={() => removeToast(t.id)} className="text-[#667A9E] hover:text-[#10213F]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Top Header Navigation (Clean, Translucent, Editorial) */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#DCE4F2] px-6 lg:px-10 h-16 flex items-center justify-between transition-all">
        {/* Brand / Logo */}
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#10213F] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <span className="font-serif italic font-bold text-sm text-[#347EFF]">A</span>
            </div>
            <div>
              <div className="font-serif text-lg font-bold tracking-tight text-[#10213F] flex items-center gap-1">
                Account<span className="text-[#347EFF] italic">IQ</span>
              </div>
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-[#DCE4F2]">
            <span className="neura-badge-outline text-[10px]">
              Creative Newtech Limited
            </span>
          </div>
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                  isActive
                    ? "text-[#347EFF] font-semibold bg-[#EAF1FF]"
                    : "text-[#667A9E] hover:text-[#10213F] hover:bg-slate-100/60"
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                      isActive ? "bg-[#347EFF] text-white" : "bg-[#EEF3FF] text-[#347EFF]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Header Actions */}
        <div className="flex items-center gap-3">
          {/* Rep Selector if in Sales Rep mode */}
          {currentRole === "sales_rep" && repRole?.available_reps && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs bg-[#EEF3FF] border border-[#DCE4F2] rounded-full px-3 py-1">
              <span className="text-[#667A9E] text-[11px]">Rep:</span>
              <select
                value={currentRepId}
                onChange={(e) => setCurrentRepId(e.target.value)}
                className="bg-transparent font-semibold text-[#10213F] outline-none cursor-pointer text-xs"
              >
                {repRole.available_reps.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.division.replace("div_", "").toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Regenerate AI Button */}
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-white text-[#10213F] border border-[#DCE4F2] hover:border-[#347EFF] hover:text-[#347EFF] transition-all shadow-2xs disabled:opacity-50"
            title="Re-run AI recommendation and routing engine across all accounts"
          >
            <RefreshCw className={`w-3 h-3 text-[#347EFF] ${isRegenerating ? "animate-spin" : ""}`} />
            <span>{isRegenerating ? "Analyzing..." : "Regenerate AI"}</span>
          </button>

          {/* Demo Persona Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-[#10213F] hover:bg-[#1c3666] text-white rounded-full text-xs font-medium transition-all shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#347EFF]"></span>
              <span className="capitalize font-semibold">{currentRole.replace("_", " ")}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-300 ml-0.5" />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#DCE4F2] py-2.5 z-50 animate-in fade-in-50">
                <div className="px-3.5 py-1.5 text-[10px] font-bold text-[#667A9E] uppercase tracking-wider">
                  Switch Demo Persona
                </div>
                <button
                  onClick={() => {
                    setRole("sales_rep");
                    setRoleMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs hover:bg-[#EEF3FF] flex items-start gap-2.5 transition-colors ${
                    currentRole === "sales_rep" ? "bg-[#EAF1FF] text-[#347EFF]" : "text-[#10213F]"
                  }`}
                >
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-[#347EFF] shrink-0" />
                  <div>
                    <div className="font-bold">Sales Representative</div>
                    <div className="text-[#667A9E] text-[11px]">View assigned leads, recommendations, and update status.</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setRole("sales_manager");
                    setRoleMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs hover:bg-[#EEF3FF] flex items-start gap-2.5 transition-colors ${
                    currentRole === "sales_manager" ? "bg-[#EAF1FF] text-[#347EFF]" : "text-[#10213F]"
                  }`}
                >
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-[#347EFF] shrink-0" />
                  <div>
                    <div className="font-bold">Sales Manager</div>
                    <div className="text-[#667A9E] text-[11px]">Team workload, routing dispatch, and division analytics.</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setRole("admin");
                    setRoleMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs hover:bg-[#EEF3FF] flex items-start gap-2.5 transition-colors ${
                    currentRole === "admin" ? "bg-[#EAF1FF] text-[#347EFF]" : "text-[#10213F]"
                  }`}
                >
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-[#347EFF] shrink-0" />
                  <div>
                    <div className="font-bold">System Administrator</div>
                    <div className="text-[#667A9E] text-[11px]">Data quality governance, catalog management, model resets.</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Mobile Navigation Row (Horizontal Scrollable) */}
      <div className="md:hidden flex items-center gap-1 px-4 py-2 bg-white/70 backdrop-blur-xs border-b border-[#DCE4F2] overflow-x-auto scrollbar-none">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                isActive
                  ? "text-[#347EFF] font-semibold bg-[#EAF1FF]"
                  : "text-[#667A9E] hover:text-[#10213F]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="border-t border-[#DCE4F2] bg-white py-6 px-6 lg:px-10 text-xs text-[#667A9E] flex flex-col sm:flex-row items-center justify-between gap-3 mt-12">
        <div className="flex items-center gap-2">
          <span className="font-serif font-bold text-[#10213F]">AccountIQ</span>
          <span>•</span>
          <span>Creative Newtech Limited (PS1 Hackathon Solution)</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>100% Local AI Scoring Engine</span>
          <span>•</span>
          <span>Zero Paid API Dependencies</span>
          <span>•</span>
          <span>Synthetic Demonstration Dataset</span>
        </div>
      </footer>
    </div>
  );
};
