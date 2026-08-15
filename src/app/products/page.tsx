'use client';

import React, { useState, useEffect } from 'react';
import { PackageCheck, Plus, Search, Scale, Layers } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Form states for new product
  const [newProductName, setNewProductName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newMaterial, setNewMaterial] = useState('PET');
  const [newWeight, setNewWeight] = useState(20);
  const [newUnits, setNewUnits] = useState(1000000);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Failed to fetch products:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalMarketPlasticKg = products.reduce((acc, p) => acc + (p.plasticWeightGrams * p.unitsSoldAnnual) / 1000, 0);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName || !newSku) return;

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProductName,
          sku: newSku,
          material: newMaterial,
          plasticWeightGrams: newWeight,
          unitsSoldAnnual: newUnits,
        })
      });

      if (res.ok) {
        fetchProducts();
        setModalOpen(false);
        setNewProductName('');
        setNewSku('');
      }
    } catch (e) {
      console.error('Failed to create product SKU:', e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <PackageCheck className="w-6 h-6 text-emerald-500" /> Products & Packaging SKU Registry
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Track packaging plastic weight per unit to automatically compute total plastic introduced into the market in Hostinger MySQL.
          </p>
        </div>

        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register New Product SKU
        </button>
      </div>

      {/* Summary KPI Banner */}
      <div className="enterprise-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Plastic Introduced into Market</span>
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {(totalMarketPlasticKg / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">Metric Tons</span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
          <Layers className="w-4 h-4 text-blue-500" />
          <span>Calculated dynamically across <strong className="text-slate-900 dark:text-slate-200">{products.length} registered SKUs</strong></span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Products Data Table */}
      <div className="enterprise-panel p-5 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">SKU Code</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Packaging Material</th>
                <th className="py-3 px-4">Weight / Unit</th>
                <th className="py-3 px-4">Annual Units Sold</th>
                <th className="py-3 px-4 text-right">Total Plastic (MT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {filteredProducts.map((p) => {
                const totalMt = ((p.plasticWeightGrams * p.unitsSoldAnnual) / 1000000).toFixed(2);
                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">{p.sku}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">{p.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold px-2 py-0.5 rounded text-[11px]">
                        {p.packagingMaterial}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{p.plasticWeightGrams} g</td>
                    <td className="py-3.5 px-4 font-mono">{p.unitsSoldAnnual?.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-slate-100">{totalMt} MT</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Register New Packaging SKU</h3>
            
            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PureJuice Orange 250ml"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PJ-ORG-250"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Material Category</label>
                  <select
                    value={newMaterial}
                    onChange={(e) => setNewMaterial(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="PET">PET (Polyethylene)</option>
                    <option value="HDPE">HDPE (High-Density)</option>
                    <option value="LDPE">LDPE (Low-Density)</option>
                    <option value="PP">PP (Polypropylene)</option>
                    <option value="PVC">PVC</option>
                    <option value="PS">PS (Polystyrene)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Plastic Weight (grams)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-semibold">Annual Units Sold</label>
                  <input
                    type="number"
                    required
                    value={newUnits}
                    onChange={(e) => setNewUnits(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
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
                  Save Product SKU to MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
