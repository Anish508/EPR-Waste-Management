'use client';

import React, { useState, useEffect } from 'react';
import { useRole } from '@/context/role-context';
import { Truck, Plus, MapPin, FileText, CheckCircle2, Clock, Image as ImageIcon, AlertCircle, ShieldCheck } from 'lucide-react';

export default function CollectionsPage() {
  const { role } = useRole();
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [reqCategory, setReqCategory] = useState('PET Bottles & Rigid Containers');
  const [reqWeight, setReqWeight] = useState(12000);
  const [reqAddress, setReqAddress] = useState('Taloja Sector 2, Navi Mumbai');

  const fetchCollections = async () => {
    try {
      const res = await fetch('/api/collections');
      if (res.ok) {
        const data = await res.json();
        setCollections(data);
      }
    } catch (e) {
      console.error('Failed to fetch collections:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleAcceptRequest = async (id: string) => {
    try {
      const res = await fetch('/api/collections', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'IN_TRANSIT' }),
      });
      if (res.ok) {
        fetchCollections();
      }
    } catch (e) {
      console.error('Failed to accept collection request:', e);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialCategory: reqCategory,
          weightKg: reqWeight,
          pickupAddress: reqAddress,
          gpsLocation: '19.0760° N, 72.8777° E (Mumbai Hub)',
        }),
      });

      if (res.ok) {
        fetchCollections();
        setModalOpen(false);
      }
    } catch (e) {
      console.error('Failed to create collection request:', e);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> VERIFIED</span>;
      case 'IN_TRANSIT':
        return <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1"><Clock className="w-3 h-3"/> IN TRANSIT</span>;
      default:
        return <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1"><AlertCircle className="w-3 h-3"/> PENDING ACCEPTANCE</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-500" /> Waste Collection Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Log, track GPS locations, weighbridge receipts, and photo proof for waste collection batches in Hostinger MySQL.
          </p>
        </div>

        {/* RBAC Action Button: Company Admin & Super Admin only */}
        {(role === 'COMPANY_ADMIN' || role === 'SUPER_ADMIN') && (
          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Collection Request
          </button>
        )}
      </div>

      {/* Collection Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((col) => (
          <div key={col.id} className="enterprise-panel p-5 rounded-2xl space-y-4 relative flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">{col.requestNumber}</span>
                {getStatusBadge(col.status)}
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{col.materialCategory}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Assigned to: {col.company?.name || 'EcoLogistics Waste Solutions'}</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Logged Weight</span>
                  <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{(col.weightKg / 1000).toFixed(2)} MT <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">({col.weightKg.toLocaleString()} kg)</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Target Date</span>
                  <p className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{col.targetDate}</p>
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{col.pickupAddress}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[10px]">
                  <span>GPS: {col.gpsLocation || '19.0760° N, 72.8777° E'}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              {(col.status === 'PENDING' || col.status === 'PENDING ACCEPTANCE') && (role === 'COLLECTION_AGENCY' || role === 'SUPER_ADMIN') && (
                <button
                  onClick={() => handleAcceptRequest(col.id)}
                  className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer mb-2"
                >
                  <Truck className="w-3.5 h-3.5" /> Accept & Start Transit
                </button>
              )}

              <div className="flex items-center justify-between text-xs">
                <button className="text-emerald-600 dark:text-emerald-400 hover:underline text-xs font-semibold flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Pickup Manifest
                </button>
                <span className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-500" /> Photo Uploaded
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Create Waste Collection Request</h3>

            <form onSubmit={handleCreateRequest} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Material Category</label>
                <select
                  value={reqCategory}
                  onChange={(e) => setReqCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100"
                >
                  <option value="PET Bottles & Rigid Containers">PET Bottles & Rigid Containers</option>
                  <option value="HDPE Containers & Jugs">HDPE Containers & Jugs</option>
                  <option value="LDPE Films & Packaging">LDPE Films & Packaging</option>
                  <option value="Polypropylene (PP) Woven Sacks">Polypropylene (PP) Woven Sacks</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Expected Weight (kg)</label>
                <input
                  type="number"
                  required
                  value={reqWeight}
                  onChange={(e) => setReqWeight(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Pickup Address</label>
                <textarea
                  required
                  rows={2}
                  value={reqAddress}
                  onChange={(e) => setReqAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100"
                ></textarea>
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
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Collection Request to MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
