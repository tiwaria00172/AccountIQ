import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Package,
  TrendingUp,
  DollarSign,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Compass,
  ArrowUpRight
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { api } from "../services/api";
import { DashboardSummary, Opportunity } from "../types";

const CHART_COLORS = ["#347EFF", "#667A9E", "#8EB3FF", "#A3C4FF", "#269C68", "#D99A32", "#10213F", "#C4D6F5"];

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [revenueTrends, setRevenueTrends] = useState<any[]>([]);
  const [charts, setCharts] = useState<any | null>(null);
  const [recentOpps, setRecentOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getDashboardSummary(),
      api.getDashboardRevenue(),
      api.getDashboardCharts(),
      api.getOpportunities({ limit: 5 })
    ])
      .then(([sumData, revData, chartData, oppData]) => {
        setSummary(sumData);
        setRevenueTrends(revData);
        setCharts(chartData);
        setRecentOpps(oppData.opportunities);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="flex flex-col items-center gap-3 text-[#667A9E]">
          <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-medium tracking-wide">Loading revenue intelligence overview...</span>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      title: "Total Customers",
      value: summary.total_customers.toLocaleString(),
      subtext: "Enterprise accounts modeled",
      trend: "100% active",
      icon: Users
    },
    {
      title: "Active Opportunities",
      value: summary.active_opportunities.toLocaleString(),
      subtext: `${summary.cross_sell_count} Cross-sell • ${summary.upsell_count} Upsell`,
      trend: "+14% this month",
      icon: Sparkles
    },
    {
      title: "Potential Pipeline",
      value: `₹${(summary.potential_pipeline_value / 10000000).toFixed(2)} Cr`,
      subtext: "Across 6 distributor divisions",
      trend: "High affinity",
      icon: DollarSign
    },
    {
      title: "Won Revenue",
      value: `₹${(summary.won_revenue / 100000).toFixed(1)} L`,
      subtext: `${summary.conversion_rate}% closed conversion`,
      trend: "+84.5% lift",
      icon: Award
    },
    {
      title: "Integrated Solutions",
      value: summary.integrated_solution_count.toLocaleString(),
      subtext: "Packaged multi-division suites",
      trend: "5 packages",
      icon: Package
    },
    {
      title: "Avg Confidence Score",
      value: `${summary.average_opportunity_score}%`,
      subtext: "Transparent 6-factor model",
      trend: "Verified",
      icon: CheckCircle2
    }
  ];

  return (
    <div className="space-y-12">
      {/* 1. Neura-Inspired Editorial Hero Section */}
      <section className="relative text-center pt-8 pb-10 px-4 max-w-4xl mx-auto space-y-6">
        {/* Outlined Badge */}
        <div className="inline-flex items-center gap-2">
          <span className="neura-badge-outline text-[11px] tracking-wider py-1 px-4">
            AI-POWERED REVENUE INTELLIGENCE
          </span>
        </div>

        {/* Editorial Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif text-[#10213F] tracking-tight leading-[1.15]">
          Your customer data knows where the next{" "}
          <span className="serif-italic-accent">revenue opportunity lies.</span>
        </h1>

        {/* Supporting Description */}
        <p className="text-sm sm:text-base text-[#667A9E] max-w-2xl mx-auto leading-relaxed">
          AccountIQ unifies customer intelligence, identifies high-value cross-sell opportunities, and connects every recommendation to the right sales team.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/opportunities" className="neura-btn-primary px-6 py-2.5 text-xs">
            <span>Explore Platform</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/pilot" className="neura-btn-secondary px-6 py-2.5 text-xs">
            <span>See How It Works</span>
          </Link>
        </div>

        {/* 4 Concise Demo Metrics Underneath */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#DCE4F2]/80 max-w-3xl mx-auto text-center">
          <div className="p-3 rounded-xl bg-white/70 border border-[#DCE4F2]">
            <div className="font-serif text-lg font-bold text-[#10213F]">150+</div>
            <div className="text-[11px] text-[#667A9E]">Demo Customers</div>
          </div>
          <div className="p-3 rounded-xl bg-white/70 border border-[#DCE4F2]">
            <div className="font-serif text-lg font-bold text-[#10213F]">35 SKUs</div>
            <div className="text-[11px] text-[#667A9E]">6 Tech Divisions</div>
          </div>
          <div className="p-3 rounded-xl bg-white/70 border border-[#DCE4F2]">
            <div className="font-serif text-lg font-bold text-[#10213F]">6-Factor</div>
            <div className="text-[11px] text-[#667A9E]">AI Opportunity Scoring</div>
          </div>
          <div className="p-3 rounded-xl bg-white/70 border border-[#DCE4F2]">
            <div className="font-serif text-lg font-bold text-[#10213F]">Automated</div>
            <div className="text-[11px] text-[#667A9E]">Intelligent Sales Routing</div>
          </div>
        </div>
      </section>

      {/* 2. Dashboard Overview Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-[#DCE4F2]">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Executive Dashboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Your revenue <span className="serif-italic-accent">intelligence overview.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1">
            Real-time pipeline performance, attached cross-sell penetration, and division revenue.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#667A9E]">Dataset:</span>
          <span className="neura-badge text-[10px]">Synthetic Demo Data • Creative Newtech PS1</span>
        </div>
      </div>

      {/* 3. Refined KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {kpis.map((k, i) => (
          <div key={i} className="neura-card p-4 flex flex-col justify-between hover:border-[#347EFF]/40 transition-colors">
            <div>
              <div className="text-[11px] font-medium text-[#667A9E]">{k.title}</div>
              <div className="text-xl sm:text-2xl font-serif font-bold text-[#10213F] tracking-tight mt-1.5">
                {k.value}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#EEF3FF] flex items-center justify-between text-[10px]">
              <span className="text-[#667A9E] truncate">{k.subtext}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue & Cross-Sell Trend */}
        <div className="lg:col-span-2 neura-card p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#10213F]">Monthly Revenue & Cross-Sell Trajectory</h3>
              <p className="text-xs text-[#667A9E] mt-0.5">Growth curve with attached whitespace product billing (₹ Lakhs)</p>
            </div>
            <span className="neura-badge text-[10px]">
              +84.5% Cross-Sell
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="neuraBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#347EFF" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#347EFF" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="neuraNavy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10213F" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10213F" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3FF" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#667A9E" }} tickLine={false} axisLine={{ stroke: "#DCE4F2" }} />
                <YAxis tick={{ fontSize: 11, fill: "#667A9E" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#DCE4F2",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                    boxShadow: "0 4px 14px rgba(16, 33, 63, 0.08)"
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                <Area type="monotone" dataKey="revenue" name="Total Gross Revenue" stroke="#10213F" strokeWidth={2} fillOpacity={1} fill="url(#neuraNavy)" />
                <Area type="monotone" dataKey="cross_sell" name="Cross-Sell Billing" stroke="#347EFF" strokeWidth={2.5} fillOpacity={1} fill="url(#neuraBlue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Opportunity Stage Distribution */}
        <div className="neura-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#10213F]">Opportunity Stage Distribution</h3>
            <p className="text-xs text-[#667A9E] mt-0.5">Active opportunities progressing through lifecycle</p>

            <div className="h-44 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.by_status || []}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {(charts?.by_status || []).map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#DCE4F2",
                      borderRadius: "0.5rem",
                      fontSize: "11px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#DCE4F2]/60 text-xs text-[#667A9E]">
            {(charts?.by_status || []).slice(0, 6).map((item: any, idx: number) => (
              <div key={idx} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></span>
                <span className="truncate">{item.status}: <strong className="text-[#10213F]">{item.count}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Opportunities by Division + Top Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Division */}
        <div className="neura-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#10213F]">Pipeline Volume by Division</h3>
              <p className="text-xs text-[#667A9E] mt-0.5">Distribution across distributor technology practices</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.by_division || []} layout="vertical" margin={{ left: -10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EEF3FF" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#667A9E" }} tickLine={false} axisLine={{ stroke: "#DCE4F2" }} />
                <YAxis dataKey="division" type="category" width={140} tick={{ fontSize: 10, fill: "#10213F" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#DCE4F2",
                    borderRadius: "0.5rem",
                    fontSize: "11px"
                  }}
                />
                <Bar dataKey="count" name="Opportunities Count" fill="#347EFF" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Product Categories */}
        <div className="neura-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#10213F]">Top Recommended Product Categories</h3>
              <p className="text-xs text-[#667A9E] mt-0.5">Highest frequency cross-sell recommendations identified by AI</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.top_categories || []} margin={{ left: -20, right: 10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3FF" />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#667A9E" }} tickLine={false} interval={0} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10, fill: "#667A9E" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#DCE4F2",
                    borderRadius: "0.5rem",
                    fontSize: "11px"
                  }}
                />
                <Bar dataKey="count" name="Recommendation Frequency" fill="#10213F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. Recent High-Confidence Opportunities Table */}
      <div className="neura-card overflow-hidden">
        <div className="p-6 border-b border-[#DCE4F2] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#10213F]">Recent High-Confidence Opportunities</h3>
            <p className="text-xs text-[#667A9E] mt-0.5">Top-ranked accounts ready for sales outreach</p>
          </div>
          <Link
            to="/opportunities"
            className="text-xs font-semibold text-[#347EFF] hover:text-[#2466E8] flex items-center gap-1 transition-colors"
          >
            <span>View All ({summary.active_opportunities})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#667A9E]">
            <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
              <tr>
                <th className="py-3 px-5">Account Name</th>
                <th className="py-3 px-5">Recommendation</th>
                <th className="py-3 px-5">Type</th>
                <th className="py-3 px-5">AI Match</th>
                <th className="py-3 px-5">Est. Value</th>
                <th className="py-3 px-5">Division</th>
                <th className="py-3 px-5">Assigned Lead</th>
                <th className="py-3 px-5">Stage</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FF]">
              {recentOpps.map((opp) => (
                <tr key={opp.id} className="hover:bg-[#F6F8FF] transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-[#10213F]">
                    <Link to={`/customers?search=${encodeURIComponent(opp.customer_name)}`} className="hover:text-[#347EFF]">
                      {opp.customer_name}
                    </Link>
                    <div className="text-[10px] text-[#667A9E] font-normal">{opp.customer_industry}</div>
                  </td>
                  <td className="py-3.5 px-5 text-[#10213F]">
                    {opp.recommendation_type === "Integrated Solution" ? (
                      <span className="font-semibold text-[#347EFF]">{opp.solution_name}</span>
                    ) : (
                      <span>{opp.product_name}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF1FF] text-[#347EFF] border border-[#DCE4F2]">
                      {opp.recommendation_type}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 font-bold text-[#347EFF]">
                    {opp.confidence_score}%
                  </td>
                  <td className="py-3.5 px-5 font-bold text-[#10213F]">
                    ₹{(opp.estimated_value / 100000).toFixed(2)} L
                  </td>
                  <td className="py-3.5 px-5 text-[#667A9E]">
                    {opp.division_name}
                  </td>
                  <td className="py-3.5 px-5 text-[#10213F]">
                    {opp.rep_name}
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-[#10213F]">
                      {opp.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Link
                      to="/opportunities/manage"
                      className="text-[#347EFF] hover:text-[#2466E8] font-semibold inline-flex items-center gap-0.5"
                    >
                      Manage <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
