import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  Award,
  Users,
  Clock,
  Layers,
  ArrowUpRight,
  Filter
} from "lucide-react";
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from "recharts";
import { api } from "../services/api";
import { Division } from "../types";

const CHART_COLORS = ["#347EFF", "#667A9E", "#8EB3FF", "#A3C4FF", "#269C68", "#D99A32"];

export const Analytics: React.FC = () => {
  const [data, setData] = useState<any | null>(null);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [selectedDivision, setSelectedDivision] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDivisions().then(setDivisions).catch(console.error);
  }, []);

  const fetchAnalytics = () => {
    setLoading(true);
    api.getAnalyticsOverview(selectedDivision !== "All" ? selectedDivision : undefined)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDivision]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="w-8 h-8 border-3 border-[#347EFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { overview, divisions: divPerf, aging_distribution: aging } = data;

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#347EFF]">
            Commercial Analytics
          </span>
          <h2 className="text-3xl font-serif text-[#10213F] tracking-tight mt-0.5">
            Sales manager <span className="serif-italic-accent">revenue analytics.</span>
          </h2>
          <p className="text-xs text-[#667A9E] mt-1 max-w-xl">
            Real-time pipeline performance, division quota attainment, deal velocity, and pipeline aging.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="text-xs py-2 px-3.5 bg-white border border-[#DCE4F2] rounded-full text-[#10213F] font-semibold shadow-2xs outline-none"
          >
            <option value="All">All Divisions</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Pipeline Value</div>
          <div className="text-lg font-serif font-bold text-[#10213F] mt-1">₹{(overview.total_pipeline_value / 10000000).toFixed(2)} Cr</div>
          <span className="text-[10px] text-[#667A9E]">Active potential</span>
        </div>

        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Won Revenue</div>
          <div className="text-lg font-serif font-bold text-emerald-700 mt-1">₹{(overview.total_won_revenue / 100000).toFixed(1)} L</div>
          <span className="text-[10px] text-emerald-700 font-semibold">Closed orders</span>
        </div>

        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Cross-Sell Revenue</div>
          <div className="text-lg font-serif font-bold text-[#347EFF] mt-1">₹{(overview.cross_sell_revenue / 100000).toFixed(1)} L</div>
          <span className="text-[10px] text-[#667A9E]">Whitespace</span>
        </div>

        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Solution Revenue</div>
          <div className="text-lg font-serif font-bold text-[#10213F] mt-1">₹{(overview.integrated_solution_revenue / 100000).toFixed(1)} L</div>
          <span className="text-[10px] text-[#667A9E]">Bundled suites</span>
        </div>

        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Conversion Rate</div>
          <div className="text-lg font-serif font-bold text-[#10213F] mt-1">{overview.conversion_rate}%</div>
          <span className="text-[10px] text-[#667A9E]">Target: 28%</span>
        </div>

        <div className="neura-card p-4">
          <div className="text-[11px] text-[#667A9E] font-medium">Avg Sales Cycle</div>
          <div className="text-lg font-serif font-bold text-[#10213F] mt-1">{overview.avg_sales_cycle_days} Days</div>
          <span className="text-[10px] text-emerald-700 font-semibold">-16d vs baseline</span>
        </div>
      </div>

      {/* Row 2: Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 neura-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#10213F]">Division Pipeline vs Won Attainment</h3>
              <p className="text-xs text-[#667A9E] mt-0.5">Pipeline volume and realized revenue by product division (₹ Lakhs)</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divPerf} margin={{ left: -10, right: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3FF" />
                <XAxis dataKey="division_name" tick={{ fontSize: 10, fill: "#667A9E" }} tickLine={false} interval={0} angle={-10} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: "#667A9E" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#DCE4F2",
                    borderRadius: "0.5rem",
                    fontSize: "11px"
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                <Bar dataKey="pipeline" name="Active Pipeline (₹)" fill="#8EB3FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="won_revenue" name="Won Revenue (₹)" fill="#10213F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Opportunity Aging Distribution */}
        <div className="neura-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#10213F]">Opportunity Aging Analysis</h3>
            <p className="text-xs text-[#667A9E] mt-0.5">Active days since initial detection</p>
            <div className="h-44 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aging}
                    dataKey="count"
                    nameKey="bracket"
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={68}
                    paddingAngle={4}
                  >
                    {aging.map((_: any, idx: number) => (
                      <Cell key={`age-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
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
          <div className="space-y-1.5 pt-3 border-t border-[#EEF3FF] text-xs">
            {aging.map((item: any, i: number) => (
              <div key={i} className="flex justify-between text-[#667A9E]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}></span>
                  {item.bracket}
                </span>
                <strong className="text-[#10213F]">{item.count} deals</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Division Performance Table */}
      <div className="neura-card overflow-hidden">
        <div className="p-5 border-b border-[#DCE4F2] flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#10213F] uppercase tracking-wider">
            Practice Quota & Opportunity Breakdown
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#667A9E]">
            <thead className="bg-[#EEF3FF]/70 text-[#10213F] font-semibold border-b border-[#DCE4F2]">
              <tr>
                <th className="py-3 px-5">Division Name</th>
                <th className="py-3 px-5">Active Deals</th>
                <th className="py-3 px-5">Pipeline Value</th>
                <th className="py-3 px-5">Target</th>
                <th className="py-3 px-5">Won Revenue</th>
                <th className="py-3 px-5 text-right">Quota Attainment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FF]">
              {divPerf.map((d: any) => (
                <tr key={d.division_id} className="hover:bg-[#F6F8FF]">
                  <td className="py-3.5 px-5 font-bold text-[#10213F]">{d.division_name}</td>
                  <td className="py-3.5 px-5 text-[#10213F]">{d.opportunity_count}</td>
                  <td className="py-3.5 px-5 font-serif font-bold text-[#10213F]">₹{(d.pipeline / 100000).toFixed(2)} L</td>
                  <td className="py-3.5 px-5 text-[#667A9E]">₹{(d.target / 100000).toFixed(1)} L</td>
                  <td className="py-3.5 px-5 font-serif font-bold text-emerald-700">₹{(d.won_revenue / 100000).toFixed(2)} L</td>
                  <td className="py-3.5 px-5 text-right font-serif font-bold text-[#347EFF]">
                    {d.attainment_pct}%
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
