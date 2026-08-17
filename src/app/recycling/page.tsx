'use client';

import React, { useState, useEffect } from 'react';
import { useRole } from '@/context/role-context';
import { Recycle, FileCheck, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RecyclingPage() {
  const { role } = useRole();
  const [logs, setLogs] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [receivedKg, setReceivedKg] = useState(18200);
  const [processedKg, setProcessedKg] = useState(16500);
  const [recyclerName, setRecyclerName] = useState('RePoly CleanTech Unit 1');

  const calculatedRecovery = ((processedKg / receivedKg) * 100).toFixed(2);

  const fetchRecyclingLogs = async () => {
    try {
      const res = await fetch('/api/recycling');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error('Failed to fetch recycling logs:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async () => {
    try {
      const res = await fetch('/api/collections');
      if (res.ok) {
        const data = await res.json();
        setCollections(data);
        if (data.length > 0) {
          const transitReq = data.find((c: any) => c.status === 'IN_TRANSIT') || data[0];
          setSelectedCollectionId(transitReq.id);
          setReceivedKg(transitReq.weightKg || 18200);
          setProcessedKg(Math.round((transitReq.weightKg || 18200) * 0.9));
        }
      }
    } catch (e) {
      console.error('Failed to fetch collections:', e);
    }
  };

  useEffect(() => {
    fetchRecyclingLogs();
    fetchCollections();
  }, []);

  const handleSelectCollection = (id: string) => {
    setSelectedCollectionId(id);
    const selected = collections.find((c) => c.id === id);
    if (selected) {
      setReceivedKg(selected.weightKg);
      setProcessedKg(Math.round(selected.weightKg * 0.9));
    }
  };

  const handleProcessBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/recycling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collectionRequestId: selectedCollectionId,
          recyclerName,
          receivedWeightKg: receivedKg,
          processedWeightKg: processedKg,
        }),
      });

      if (res.ok) {
        fetchRecyclingLogs();
        fetchCollections();
        setModalOpen(false);
      }
    } catch (e) {
      console.error('Failed to process recycling batch:', e);
    }
  };

  const handleAuditCertificate = async (id: string) => {
    try {
      const res = await fetch('/api/recycling', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'AUDITED' }),
      });
      if (res.ok) {
        fetchRecyclingLogs();
      }
    } catch (e) {
      console.error('Failed to audit certificate:', e);
    }
  };

  const totalReceivedMt = (logs.reduce((sum, l) => sum + l.receivedWeightKg, 0) / 1000).toFixed(1);
  const totalProcessedMt = (logs.reduce((sum, l) => sum + l.processedWeightKg, 0) / 1000).toFixed(2);
  const avgYield = logs.length > 0 
    ? (logs.reduce((sum, l) => sum + l.recoveryRatePercent, 0) / logs.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Recycle className="w-6 h-6 text-cyan-500" /> Recycler Portal & Processing Receipts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Log incoming plastic waste processing, record material recovery yield %, and issue digital recycling certificates in Hostinger MySQL.
          </p>
        </div>

        {/* RBAC Action Button: Recycler & Super Admin only */}
        {(role === 'RECYCLER' || role === 'SUPER_ADMIN') && (
          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <FileCheck className="w-4 h-4" /> Process Batch & Issue Certificate
          </button>
        )}
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 uppercase font-bold">Total Inbound Material Received</span>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{totalReceivedMt} MT</p>
        </div>
        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 uppercase font-bold">Processed & Recycled Material</span>
          <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">{totalProcessedMt} MT</p>
        </div>
        <div className="enterprise-panel p-4 rounded-2xl">
          <span className="text-[11px] text-slate-500 uppercase font-bold">Average Recovery Yield</span>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{avgYield}%</p>
        </div>
      </div>

      {/* Logs Table */}
      <div className="enterprise-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-slate-100">
          Recycling Processing Certificates Register
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Certificate #</th>
                <th className="py-3 px-4">Collection Req #</th>
                <th className="py-3 px-4">Recycler Facility</th>
                <th className="py-3 px-4">Received Weight</th>
                <th className="py-3 px-4">Processed Weight</th>
                <th className="py-3 px-4">Yield %</th>
                <th className="py-3 px-4">Status / Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-cyan-500" /> {log.certificateNumber}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400">{log.collectionRequest?.requestNumber || 'REQ-2026-0081'}</td>
                  <td className="py-3.5 px-4 font-semibold">{log.recyclerName}</td>
                  <td className="py-3.5 px-4 font-mono">{(log.receivedWeightKg / 1000).toFixed(2)} MT</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">{(log.processedWeightKg / 1000).toFixed(2)} MT</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-bold">{log.recoveryRatePercent}%</td>
                  <td className="py-3.5 px-4">
                    {log.status === 'AUDITED' ? (
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                        CPCB AUDITED
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAuditCertificate(log.id)}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-2 py-1 rounded text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Approve & Audit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Process Waste & Issue Certificate</h3>

            <form onSubmit={handleProcessBatch} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Select Collection Request Batch</label>
                <select
                  value={selectedCollectionId}
                  onChange={(e) => handleSelectCollection(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono text-xs font-semibold"
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.requestNumber} - {c.materialCategory} ({(c.weightKg / 1000).toFixed(2)} MT) [{c.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Recycler Facility Name</label>
                <input
                  type="text"
                  required
                  value={recyclerName}
                  onChange={(e) => setRecyclerName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Received Weight (kg)</label>
                  <input
                    type="number"
                    required
                    value={receivedKg}
                    onChange={(e) => setReceivedKg(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Processed Yield (kg)</label>
                  <input
                    type="number"
                    required
                    value={processedKg}
                    onChange={(e) => setProcessedKg(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">Calculated Recovery Yield:</span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{calculatedRecovery}%</span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Certificate to MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
