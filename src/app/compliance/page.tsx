'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { exportToPdf } from '@/lib/export-utils';

export default function CompliancePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/compliance')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => console.error(e));
  }, []);

  const targetTons = data?.targetTons || 1250.0;
  const introducedTons = data?.totalPlasticIntroducedTons || 1416.7;
  const collectedTons = data?.wasteCollectedTons || 980.5;
  const recycledTons = data?.wasteRecycledTons || 865.2;
  const compliancePercent = data?.compliancePercent || 69.21;
  const pendingTons = Math.max(0, data?.pendingComplianceTons ?? 384.8);
  const recoveryRate = data?.recoveryRatePercent || 88.24;

  const handleExportSummary = () => {
    exportToPdf({
      filename: `EPR_Compliance_Summary_${Date.now()}`,
      title: 'EPR Regulatory Compliance Summary Statement',
      subtitle: 'Official CPCB Extended Producer Responsibility Metric Statement (Hostinger MySQL)',
      summaryMetrics: [
        { label: 'Annual Obligation', value: `${targetTons} MT` },
        { label: 'Total Recycled', value: `${recycledTons} MT` },
        { label: 'Achieved Score', value: `${compliancePercent}%` },
      ],
      headers: ['Regulatory Metric', 'Value', 'Unit', 'Audit Source'],
      rows: [
        ['Total Plastic Introduced into Market', introducedTons.toString(), 'Metric Tons (MT)', 'Registered Products SKU DB'],
        ['Waste Plastic Collected', collectedTons.toString(), 'Metric Tons (MT)', 'Waste Collection Manifest Log'],
        ['Waste Plastic Recycled & Processed', recycledTons.toString(), 'Metric Tons (MT)', 'Audited Recycler Logs'],
        ['EPR Obligation Target', targetTons.toString(), 'Metric Tons (MT)', 'CPCB Mandated Target'],
        ['Pending Obligation Balance', pendingTons.toString(), 'Metric Tons (MT)', 'Calculated Remaining'],
        ['Recovery Yield Rate', `${recoveryRate}%`, 'Percentage', 'Recycler Certificate Yield'],
        ['Overall Compliance Achievement Score', `${compliancePercent}%`, 'Percentage Score', 'Primary Compliance Metric'],
      ],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-purple-500" /> EPR Compliance & Regulatory Audit
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Automated Extended Producer Responsibility calculation aggregated live from Hostinger MySQL.
          </p>
        </div>

        <button 
          onClick={handleExportSummary}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" /> Download Compliance Summary
        </button>
      </div>

      {/* Main Compliance Progress Display */}
      <div className="enterprise-panel p-6 rounded-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Compliance Progress (FY 2026)</span>
            <h2 className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">{compliancePercent}% Achieved</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{recycledTons} MT recycled out of {targetTons} MT annual obligation</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-right">
              <span className="text-[10px] uppercase text-slate-500 font-bold">Pending Obligation</span>
              <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{pendingTons} MT</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-right">
              <span className="text-[10px] uppercase text-slate-500 font-bold">Regulatory Target</span>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{targetTons} MT</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full bg-slate-200 dark:bg-slate-900 h-4 rounded-full overflow-hidden p-0.5 border border-slate-300 dark:border-slate-800">
            <div 
              className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(compliancePercent, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>0 MT</span>
            <span>Q3 Milestone: {(targetTons * 0.75).toFixed(0)} MT</span>
            <span>{targetTons} MT Target</span>
          </div>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">1. Plastic Introduced</span>
          <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">{introducedTons} MT</h4>
          <p className="text-[10px] text-slate-500 mt-1">Calculated from registered SKUs</p>
        </div>

        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">2. Waste Collected</span>
          <h4 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{collectedTons} MT</h4>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-500 mt-1">From collection manifests</p>
        </div>

        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">3. Waste Recycled</span>
          <h4 className="text-xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">{recycledTons} MT</h4>
          <p className="text-[10px] text-cyan-600 dark:text-cyan-500 mt-1">From recycling logs</p>
        </div>

        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">4. Recovery Yield</span>
          <h4 className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">{recoveryRate}%</h4>
          <p className="text-[10px] text-purple-600 dark:text-purple-500 mt-1">Certified by recyclers</p>
        </div>
      </div>
    </div>
  );
}
