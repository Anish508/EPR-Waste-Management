'use client';

import React, { useState, useEffect } from 'react';
import { Boxes, Flame, Recycle, Calculator, Check, Plus, X } from 'lucide-react';

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [calcWeight, setCalcWeight] = useState<number>(1000);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('Rigid Plastic');
  const [emissionFactorInput, setEmissionFactorInput] = useState('1.55');
  const [recyclingFactorInput, setRecyclingFactorInput] = useState('85.0');
  const [description, setDescription] = useState('');

  const fetchMaterials = async () => {
    try {
      const res = await fetch('/api/materials');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setMaterials(data);
          if (!selectedMaterial) setSelectedMaterial(data[0]);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          code,
          category,
          emissionFactor: emissionFactorInput,
          recyclingFactor: recyclingFactorInput,
          description
        })
      });

      if (res.ok) {
        const newMat = await res.json();
        setModalOpen(false);
        setName('');
        setCode('');
        setDescription('');
        await fetchMaterials();
        setSelectedMaterial(newMat);
      }
    } catch (error) {
      console.error('Failed to create material:', error);
    } finally {
      setLoading(false);
    }
  };

  const emissionFactor = selectedMaterial?.emissionFactor || 1.45;
  const recyclingFactor = selectedMaterial?.recyclingFactor || 88.5;

  const calculatedCo2 = ((calcWeight * emissionFactor) / 1000).toFixed(2);
  const calculatedRecycledYield = (calcWeight * (recyclingFactor / 100)).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Boxes className="w-6 h-6 text-emerald-500" /> Material Master Data & Emission Factors
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Maintain master plastic material standards, recycling yield factors, and carbon emission benchmarks in Hostinger MySQL.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Material Standard
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Materials Master Table */}
        <div className="lg:col-span-2 enterprise-panel p-5 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Polymer Categories & Conversion Factors (Hostinger MySQL)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Code</th>
                  <th className="py-2.5 px-3 font-bold">Material Name</th>
                  <th className="py-2.5 px-3 font-bold">Category</th>
                  <th className="py-2.5 px-3 font-bold">CO₂ Factor (kg/kg)</th>
                  <th className="py-2.5 px-3 font-bold">Recycling Yield</th>
                  <th className="py-2.5 px-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-800 dark:text-slate-200">
                {materials.map((mat) => (
                  <tr 
                    key={mat.code} 
                    onClick={() => setSelectedMaterial(mat)}
                    className={`cursor-pointer transition-colors ${
                      selectedMaterial?.code === mat.code 
                        ? 'bg-emerald-500/10 font-bold text-emerald-700 dark:text-emerald-300' 
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <span className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold px-2 py-0.5 rounded text-[11px]">
                        {mat.code}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100">{mat.name}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400 font-medium">{mat.category}</td>
                    <td className="py-3 px-3 text-amber-600 dark:text-amber-400 font-mono font-bold">{mat.emissionFactor}</td>
                    <td className="py-3 px-3 text-emerald-600 dark:text-emerald-400 font-mono font-bold">{mat.recyclingFactor}%</td>
                    <td className="py-3 px-3 text-right">
                      {selectedMaterial?.code === mat.code && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 ml-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Carbon & Yield Impact Calculator */}
        <div className="enterprise-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-500" /> Emission Impact Estimator
            </h3>
            <span className="text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
              {selectedMaterial?.code || 'PET'}
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Selected Material</label>
              <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{selectedMaterial?.name || 'Polyethylene Terephthalate'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{selectedMaterial?.description}</p>
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Input Recycled Weight (kg)</label>
              <input
                type="number"
                value={calcWeight}
                onChange={(e) => setCalcWeight(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold">Estimated CO₂ Avoided</span>
                  <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{calculatedCo2} MT CO₂e</p>
                </div>
                <Flame className="w-6 h-6 text-amber-500 opacity-80" />
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold">Net Recovered Polymer</span>
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{calculatedRecycledYield} kg</p>
                </div>
                <Recycle className="w-6 h-6 text-emerald-500 opacity-80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Material Standard Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Boxes className="w-5 h-5 text-emerald-500" /> Add Material Standard
              </h3>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Material Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Recycled PET (rPET)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Material Code</label>
                  <input
                    type="text"
                    required
                    placeholder="RPET"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 font-mono uppercase focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Rigid Plastic">Rigid Plastic</option>
                    <option value="Flexible Plastic">Flexible Plastic</option>
                    <option value="Multi-layered Plastic">Multi-layered Plastic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">CO₂ Factor (kg/kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={emissionFactorInput}
                    onChange={(e) => setEmissionFactorInput(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Recycling Yield (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={recyclingFactorInput}
                    onChange={(e) => setRecyclingFactorInput(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Standard description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Create Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
