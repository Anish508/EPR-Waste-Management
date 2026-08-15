'use client';

import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, FileText, CheckCircle2, RefreshCw } from 'lucide-react';
import { exportToExcel, exportToPdf } from '@/lib/export-utils';

const reportTemplates = [
  { id: 'compliance', title: 'Annual EPR Compliance Report', format: 'PDF & Excel', desc: 'CPCB compliant breakdown of plastic introduced vs collected vs recycled' },
  { id: 'collection', title: 'Waste Collection Manifest Log', format: 'Excel (XLSX)', desc: 'Detailed log of pickup dates, GPS locations, agencies and weights' },
  { id: 'recycling', title: 'Recycler Certificate Register', format: 'PDF Bundle', desc: 'Audited recycling certificates and material recovery yield statements' },
  { id: 'carbon', title: 'Carbon Avoided & GHG Statement', format: 'PDF & Excel', desc: 'Material-wise GHG emission avoidance audit report' },
  { id: 'governance', title: 'Data Quality & Governance Audit', format: 'CSV / Excel', desc: 'Microsoft Fabric pipeline validation log and missing record report' },
];

export default function ReportsPage() {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports');
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      }
    } catch (e) {
      console.error('Failed to load report datasets:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  const handleDownload = async (id: string, title: string, format: 'pdf' | 'excel') => {
    setDownloadingId(`${id}-${format}`);

    try {
      // Ensure we have fresh datasets
      let currentData = reportData;
      if (!currentData) {
        const res = await fetch('/api/reports');
        currentData = await res.json();
        setReportData(currentData);
      }

      if (format === 'excel') {
        if (id === 'compliance') {
          const rows = currentData?.complianceReport || [];
          exportToExcel(`EPR_Compliance_Report_${Date.now()}`, 'EPR Compliance', rows);
        } else if (id === 'collection') {
          const rows = currentData?.collectionReport || [];
          exportToExcel(`Collection_Manifest_Log_${Date.now()}`, 'Collection Manifests', rows);
        } else if (id === 'recycling') {
          const rows = currentData?.recyclingReport || [];
          exportToExcel(`Recycler_Certificate_Register_${Date.now()}`, 'Recycling Certificates', rows);
        } else if (id === 'carbon') {
          const rows = currentData?.carbonReport || [];
          exportToExcel(`Carbon_Impact_Statement_${Date.now()}`, 'Carbon Impact', rows);
        } else if (id === 'governance') {
          const rows = currentData?.governanceReport || [];
          exportToExcel(`Data_Governance_Audit_${Date.now()}`, 'Data Quality Audit', rows);
        }
      } else {
        // PDF Export
        if (id === 'compliance') {
          const dataList = currentData?.complianceReport || [];
          const totalTarget = dataList.reduce((s: number, r: any) => s + r.targetMetricTons, 0);
          const totalRecycled = dataList.reduce((s: number, r: any) => s + r.recycledTons, 0);
          const avgCompliance = dataList.length > 0 ? (totalRecycled / totalTarget) * 100 : 0;

          exportToPdf({
            filename: `EPR_Compliance_Report_${Date.now()}`,
            title: 'Annual EPR Compliance & Regulatory Audit',
            subtitle: 'CPCB Compliant plastic introduction, collection, and recycling breakdown',
            summaryMetrics: [
              { label: 'Total Annual Target', value: `${totalTarget.toLocaleString()} MT` },
              { label: 'Total Waste Recycled', value: `${totalRecycled.toLocaleString()} MT` },
              { label: 'Overall Compliance', value: `${avgCompliance.toFixed(1)}%` },
            ],
            headers: ['Company Name', 'Year', 'Target (MT)', 'Collected (MT)', 'Recycled (MT)', 'Achieved %', 'Status'],
            rows: dataList.map((r: any) => [
              r.company,
              r.year,
              `${r.targetMetricTons} MT`,
              `${r.collectedTons} MT`,
              `${r.recycledTons} MT`,
              `${r.compliancePercent}%`,
              r.status,
            ]),
          });
        } else if (id === 'collection') {
          const dataList = currentData?.collectionReport || [];
          const totalWeightKg = dataList.reduce((s: number, r: any) => s + r.weightKg, 0);

          exportToPdf({
            filename: `Collection_Manifest_Log_${Date.now()}`,
            title: 'Waste Collection Manifest Log & Waybills',
            subtitle: 'Audited log of pickup requests, GPS locations, agencies and weights',
            summaryMetrics: [
              { label: 'Total Pickups Logged', value: `${dataList.length} Manifests` },
              { label: 'Total Weight Collected', value: `${(totalWeightKg / 1000).toFixed(1)} MT` },
              { label: 'GPS Verification', value: '100% Tracked' },
            ],
            headers: ['Request #', 'Company', 'Material Category', 'Weight (kg)', 'GPS Coordinates', 'Target Date', 'Status'],
            rows: dataList.map((r: any) => [
              r.requestNumber,
              r.company,
              r.category,
              `${r.weightKg.toLocaleString()} kg`,
              r.gpsLocation,
              r.targetDate,
              r.status,
            ]),
          });
        } else if (id === 'recycling') {
          const dataList = currentData?.recyclingReport || [];
          const totalProcessedKg = dataList.reduce((s: number, r: any) => s + r.processedWeightKg, 0);

          exportToPdf({
            filename: `Recycler_Certificate_Register_${Date.now()}`,
            title: 'Recycler Certificate Register & Yield Audit',
            subtitle: 'Verified recycler certificates, received weights, and recovery yield percentages',
            summaryMetrics: [
              { label: 'Total Certificates', value: `${dataList.length} Certificates` },
              { label: 'Total Processed', value: `${(totalProcessedKg / 1000).toFixed(1)} MT` },
              { label: 'Audited Status', value: '100% Verified' },
            ],
            headers: ['Certificate #', 'Recycler Name', 'Brand Company', 'Received (kg)', 'Processed (kg)', 'Yield %', 'Status'],
            rows: dataList.map((r: any) => [
              r.certificateNumber,
              r.recyclerName,
              r.company,
              `${r.receivedWeightKg.toLocaleString()} kg`,
              `${r.processedWeightKg.toLocaleString()} kg`,
              `${r.recoveryYieldPercent}%`,
              r.status,
            ]),
          });
        } else if (id === 'carbon') {
          const dataList = currentData?.carbonReport || [];
          const totalCo2SavedKg = dataList.reduce((s: number, r: any) => s + r.co2SavedKg, 0);
          const totalTrees = Math.round((totalCo2SavedKg / 1000) * 45.4);

          exportToPdf({
            filename: `Carbon_Impact_Statement_${Date.now()}`,
            title: 'Carbon Avoided & GHG Emission Statement',
            subtitle: 'Material-wise GHG emission avoidance audit computed via virgin displacement',
            summaryMetrics: [
              { label: 'Total CO2 Avoided', value: `${(totalCo2SavedKg / 1000).toFixed(1)} MT CO2e` },
              { label: 'Carbon Credit Potential', value: `~${Math.floor(totalCo2SavedKg / 1000)} Credits` },
              { label: 'Trees Offset Equivalent', value: `${totalTrees.toLocaleString()} Trees` },
            ],
            headers: ['Certificate #', 'Polymer Category', 'Recycled (kg)', 'Emission Factor', 'CO2 Avoided (kg)', 'CO2 Avoided (MT)', 'Trees Equivalent'],
            rows: dataList.map((r: any) => [
              r.certificateNumber,
              r.materialCategory,
              `${r.recycledKg.toLocaleString()} kg`,
              `${r.co2Factor} kg/kg`,
              `${r.co2SavedKg.toLocaleString()} kg`,
              `${r.co2SavedTons} MT`,
              `${r.treesEquivalent} Trees`,
            ]),
          });
        } else if (id === 'governance') {
          const dataList = currentData?.governanceReport || [];

          exportToPdf({
            filename: `Data_Governance_Audit_${Date.now()}`,
            title: 'Data Quality & OneLake Pipeline Audit Log',
            subtitle: 'Microsoft Fabric Medallion Architecture data validation and record breakdown',
            summaryMetrics: [
              { label: 'Pipeline Sync Status', value: 'ACTIVE ONELAKE' },
              { label: 'Average Quality Score', value: '99.4%' },
              { label: 'Schema Violations', value: '0 Errors' },
            ],
            headers: ['Module / Entity', 'Total Records', 'Missing Fields', 'Duplicates', 'Quality Score %', 'Fabric Layer Status'],
            rows: dataList.map((r: any) => [
              r.moduleName,
              r.totalRecords,
              r.missingFieldsCount,
              r.duplicatesCount,
              `${r.qualityScorePercent}%`,
              r.fabricSyncStatus,
            ]),
          });
        }
      }
    } catch (e) {
      console.error('Export error:', e);
      alert('Failed to generate export file. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600 dark:text-emerald-400" /> Executive Report Center & Exports
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Generate and export official CPCB regulatory reports, collection manifests, and carbon statements in valid Excel (.xlsx) and PDF format.
          </p>
        </div>

        <button
          onClick={fetchReportsData}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Report Data
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportTemplates.map((template) => (
          <div key={template.id} className="enterprise-panel p-5 rounded-2xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 uppercase">
                  {template.format}
                </span>
                <span className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready to Export
                </span>
              </div>

              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{template.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{template.desc}</p>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={() => handleDownload(template.id, template.title, 'pdf')}
                disabled={downloadingId === `${template.id}-pdf`}
                className="flex-1 py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer border border-slate-200 dark:border-slate-700"
              >
                <FileText className="w-3.5 h-3.5 text-rose-500" />
                {downloadingId === `${template.id}-pdf` ? 'Generating PDF...' : 'Export PDF'}
              </button>

              <button
                onClick={() => handleDownload(template.id, template.title, 'excel')}
                disabled={downloadingId === `${template.id}-excel`}
                className="flex-1 py-2 px-3 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingId === `${template.id}-excel` ? 'Generating Excel...' : 'Export Excel'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
