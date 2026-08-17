'use client';

import React, { useState, useEffect } from 'react';
import { Building2, FileCheck, MapPin, Plus, ShieldCheck, CheckCircle2, Factory, Warehouse } from 'lucide-react';
import { exportCompanyCertificatePdf } from '@/lib/export-utils';

export default function CompanyPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'units' | 'targets'>('profile');
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [company, setCompany] = useState<any>(null);
  const [businessUnits, setBusinessUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form states for new business unit
  const [unitName, setUnitName] = useState('');
  const [unitType, setUnitType] = useState('Plant');
  const [unitLocation, setUnitLocation] = useState('');

  const fetchCompaniesList = async () => {
    try {
      const res = await fetch('/api/company?list=true');
      if (res.ok) {
        const listData = await res.json();
        setCompanies(listData);
        if (listData.length > 0 && !selectedCompanyId) {
          setSelectedCompanyId(listData[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load companies list:', e);
    }
  };

  const fetchCompanyData = async (companyId?: string) => {
    try {
      setLoading(true);
      const url = companyId ? `/api/company?companyId=${companyId}` : '/api/company';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setCompany(data);
        if (data.businessUnits) {
          setBusinessUnits(data.businessUnits);
        }
      }
    } catch (e) {
      console.error('Failed to load company:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompaniesList();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      fetchCompanyData(selectedCompanyId);
    } else {
      fetchCompanyData();
    }
  }, [selectedCompanyId]);

  const handleAddBusinessUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitName || !unitLocation) return;

    try {
      const res = await fetch('/api/business-units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: unitName,
          type: unitType,
          location: unitLocation,
          companyId: company?.id,
        }),
      });

      if (res.ok) {
        fetchCompanyData(company?.id);
        setModalOpen(false);
        setUnitName('');
        setUnitLocation('');
      }
    } catch (e) {
      console.error('Failed to create business unit:', e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Building2 className="w-6 h-6 text-emerald-500" /> Organization & Company Management
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Manage company profile, EPR registration certificates, business units, and annual plastic obligations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Company Selector Dropdown */}
          {companies.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl">
              <span className="text-xs text-slate-500 font-semibold shrink-0">Company:</span>
              <select
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                    {c.name} ({c.eprRegNumber})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Business Unit
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-4 transition-all border-b-2 cursor-pointer ${
            activeTab === 'profile' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Company Profile & EPR Details
        </button>
        <button
          onClick={() => setActiveTab('units')}
          className={`pb-3 px-4 transition-all border-b-2 cursor-pointer ${
            activeTab === 'units' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Business Units ({businessUnits.length} Facilities)
        </button>
        <button
          onClick={() => setActiveTab('targets')}
          className={`pb-3 px-4 transition-all border-b-2 cursor-pointer ${
            activeTab === 'targets' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Annual EPR Targets
        </button>
      </div>

      {/* Tab 1: Profile */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-150">
          <div className="lg:col-span-2 enterprise-panel p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{company?.name || 'AquaPure Consumer Goods Ltd.'}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Category: Brand Owner / Producer (FMCG)</p>
              </div>
              <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> EPR Verified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-mono font-bold">EPR Registration Number</span>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 font-mono">{company?.eprRegNumber || 'EPR-2026-FMCG-88491'}</p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">Issued by CPCB Regulatory Portal</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-mono font-bold">GST Identification Number</span>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 font-mono">{company?.gstNumber || '27AAACA12341Z9'}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-medium">Maharashtra Zone</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-mono font-bold">Registered Office</span>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">BKC Financial Hub, Bandra East</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-medium">Mumbai, MH - 400051</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-mono font-bold">Primary Nodal Contact</span>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">David Miller (EPR Lead)</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-medium">david.m@aquapure.com</p>
              </div>
            </div>
          </div>

          <div className="enterprise-panel p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> EPR Regulatory Certificate
            </h3>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <FileCheck className="w-10 h-10 text-emerald-500 mx-auto" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">CPCB Annual Certificate 2026</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Valid through Dec 31, 2026</p>
              </div>
              <button 
                onClick={() => exportCompanyCertificatePdf(company)}
                className="w-full py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Download PDF Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Business Units */}
      {activeTab === 'units' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-150">
          {businessUnits.map((unit) => (
            <div key={unit.id} className="enterprise-panel p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                  {unit.type}
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">Active</span>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                {unit.type === 'Plant' ? <Factory className="w-4 h-4 text-emerald-500" /> : <Warehouse className="w-4 h-4 text-amber-500" />}
                {unit.name}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {unit.location}
              </p>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Database Status:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Saved in MySQL</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: EPR Targets */}
      {activeTab === 'targets' && (
        <div className="enterprise-panel p-6 rounded-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Annual EPR Plastic Obligations (2026)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Mandated recycling targets by CPCB category</p>
            </div>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              {company?.annualTargetTons || 1250} MT Total Target
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-slate-200">Category I: Rigid Plastic (PET / HDPE)</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">680.5 MT / 800 MT (85%)</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-slate-200">Category II: Flexible Packaging (LDPE)</span>
                <span className="text-cyan-700 dark:text-cyan-400 font-bold">220.0 MT / 350 MT (62.8%)</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '62.8%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 dark:text-slate-200">Category III: Multi-layered Plastic (MLP)</span>
                <span className="text-amber-700 dark:text-amber-400 font-bold">80.0 MT / 100 MT (80%)</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Business Unit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Register New Business Unit / Facility</h3>

            <form onSubmit={handleAddBusinessUnit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Facility Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Southern Distribution Hub"
                  value={unitName}
                  onChange={(e) => setUnitName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Facility Type</label>
                <select
                  value={unitType}
                  onChange={(e) => setUnitType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100"
                >
                  <option value="Plant">Manufacturing Plant</option>
                  <option value="Warehouse">Warehouse / Logistics Depot</option>
                  <option value="Regional Office">Regional Office</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Location / Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sriperumbudur Industrial Area, Chennai, TN"
                  value={unitLocation}
                  onChange={(e) => setUnitLocation(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100"
                />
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
                  Save Business Unit to MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
