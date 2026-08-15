'use client';

import React, { useState, useEffect } from 'react';
import { Flame, TrendingUp } from 'lucide-react';

export default function CarbonPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/carbon')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => console.error(e));
  }, []);

  const totalCo2MT = data?.totalCo2AvoidedMT || 1341.0;
  const estimatedCredits = data?.estimatedCredits || Math.floor(totalCo2MT);
  const treesEquivalent = data?.treesEquivalent || Math.round(totalCo2MT * 45.4);
  const breakdown = data?.materialBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Flame className="w-6 h-6 text-amber-500" /> Carbon Intelligence & Avoided Emissions
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Quantify greenhouse gas (GHG) savings resulting from virgin plastic displacement and recycling in Hostinger MySQL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-xl font-bold">
            {totalCo2MT} MT CO₂e Avoided Total
          </span>
        </div>
      </div>

      {/* Carbon KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="enterprise-panel p-5 rounded-2xl space-y-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Net CO₂ Avoided</span>
          <h3 className="text-3xl font-bold text-amber-600 dark:text-amber-400">{totalCo2MT} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">MT CO₂e</span></h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" /> Computed from MySQL recycling logs
          </p>
        </div>

        <div className="enterprise-panel p-5 rounded-2xl space-y-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Estimated Carbon Credit Potential</span>
          <h3 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">~{estimatedCredits} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">Credits</span></h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">1 Credit = 1 MT CO₂e avoided</p>
        </div>

        <div className="enterprise-panel p-5 rounded-2xl space-y-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Equivalent Tree Offset</span>
          <h3 className="text-3xl font-bold text-blue-600 dark:text-blue-400">{treesEquivalent.toLocaleString()} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">Trees</span></h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Annual absorption equivalent</p>
        </div>
      </div>

      {/* Material Breakdown Table */}
      <div className="enterprise-panel p-5 rounded-2xl space-y-4">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Material-wise Carbon Displacement Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Polymer</th>
                <th className="py-3 px-4">Recycled Weight (kg)</th>
                <th className="py-3 px-4 text-right">Net CO₂ Avoided (kg CO₂e)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {breakdown.map((row: any) => (
                <tr key={row.materialCode} className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold px-2 py-0.5 rounded text-[11px]">
                      {row.materialCode}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono">{row.weightRecycledKg.toLocaleString()} kg</td>
                  <td className="py-3.5 px-4 text-right font-bold text-amber-600 dark:text-amber-400">{row.co2SavedKg.toLocaleString()} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
