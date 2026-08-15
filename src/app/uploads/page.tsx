'use client';

import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, History, FileText, Download, Database, Eye } from 'lucide-react';

export type CsvCategory = 'PRODUCTS' | 'COLLECTIONS' | 'RECYCLING' | 'MATERIALS' | 'BUSINESS_UNITS' | 'EPR_TARGETS' | 'COMPANIES';

interface CategoryConfig {
  id: CsvCategory;
  title: string;
  role: string;
  roleColor: string;
  columns: string;
  templateFileName: string;
  templateContent: string;
  requiredHeaders: string[];
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'PRODUCTS',
    title: 'Product Packaging SKUs',
    role: 'Company Admin / Super Admin',
    roleColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    columns: 'name, sku, packagingMaterial, plasticWeightGrams, unitsSoldAnnual',
    templateFileName: 'products_sku_template.csv',
    templateContent: 'name,sku,packagingMaterial,plasticWeightGrams,unitsSoldAnnual\nPureJuice Berry 500ml,PJ-BRY-500,PET,22.5,4500000\nEcoWash Softener 1L,EW-SOF-1000,HDPE,65.0,2100000\nNutriPack Snack 50g,NP-SNK-50,LDPE,6.4,8900000',
    requiredHeaders: ['name', 'sku', 'packagingMaterial', 'plasticWeightGrams', 'unitsSoldAnnual']
  },
  {
    id: 'COLLECTIONS',
    title: 'Waste Collection Manifests',
    role: 'Collection Agency / Company Admin',
    roleColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    columns: 'requestNumber, materialCategory, weightKg, pickupAddress, targetDate, gpsLocation',
    templateFileName: 'waste_collections_template.csv',
    templateContent: 'requestNumber,materialCategory,weightKg,pickupAddress,targetDate,gpsLocation\nREQ-2026-1001,PET Bottles & Rigid Containers,15400,Bandra Kurla Complex Sector 3,2026-08-15,19.0760° N 72.8777° E\nREQ-2026-1002,HDPE Containers & Jugs,8900,Noida Phase 2 Industrial Area,2026-08-20,28.6139° N 77.2090° E',
    requiredHeaders: ['materialCategory', 'weightKg', 'pickupAddress']
  },
  {
    id: 'RECYCLING',
    title: 'Recycling Logs',
    role: 'Recycler / Super Admin',
    roleColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    columns: 'collectionRequestNumber, recyclerName, receivedWeightKg, processedWeightKg',
    templateFileName: 'recycling_logs_template.csv',
    templateContent: 'collectionRequestNumber,recyclerName,receivedWeightKg,processedWeightKg\nREQ-2026-1001,RePoly CleanTech Unit 1,14500,13800\nREQ-2026-1002,GreenLoop Reprocessing,9800,8760',
    requiredHeaders: ['recyclerName', 'receivedWeightKg', 'processedWeightKg']
  },
  {
    id: 'MATERIALS',
    title: 'Materials Master Data',
    role: 'Super Admin / Compliance Officer',
    roleColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    columns: 'name, code, category, emissionFactor, recyclingFactor, description',
    templateFileName: 'materials_master_template.csv',
    templateContent: 'name,code,category,emissionFactor,recyclingFactor,description\nPolyethylene Terephthalate (Grade-A),PET-101,Rigid Plastic,1.45,88.5,Beverage bottles and thermoformed packaging',
    requiredHeaders: ['name', 'code', 'category', 'emissionFactor', 'recyclingFactor']
  },
  {
    id: 'BUSINESS_UNITS',
    title: 'Business Units & Facilities',
    role: 'Company Admin / Super Admin',
    roleColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    columns: 'name, type, location, companyName',
    templateFileName: 'business_units_template.csv',
    templateContent: 'name,type,location,companyName\nMumbai Plant Unit-1,Plant,Taloja MIDC Sector 2 Navi Mumbai,AquaPure Consumer Goods Ltd.',
    requiredHeaders: ['name', 'type', 'location']
  },
  {
    id: 'EPR_TARGETS',
    title: 'EPR Compliance Targets',
    role: 'Super Admin / Compliance Officer',
    roleColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    columns: 'companyName, year, targetMetricTons, collectedTons, recycledTons, compliancePercent',
    templateFileName: 'epr_targets_template.csv',
    templateContent: 'companyName,year,targetMetricTons,collectedTons,recycledTons,compliancePercent\nAquaPure Consumer Goods Ltd.,2026,1200.5,950.0,890.0,74.1',
    requiredHeaders: ['year', 'targetMetricTons']
  },
  {
    id: 'COMPANIES',
    title: 'Registered Companies & Brands',
    role: 'Super Admin (Platform Owner)',
    roleColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    columns: 'name, eprRegNumber, gstNumber, annualTargetTons, status',
    templateFileName: 'companies_master_template.csv',
    templateContent: 'name,eprRegNumber,gstNumber,annualTargetTons,status\nAquaPure Consumer Goods Ltd.,EPR-CPCB-2026-00001,27AAACA1000A1Z1,2500.0,ACTIVE',
    requiredHeaders: ['name', 'eprRegNumber']
  }
];

export default function UploadsPage() {
  const [selectedCategory, setSelectedCategory] = useState<CsvCategory>('PRODUCTS');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  const currentCategoryConfig = CATEGORIES.find(c => c.id === selectedCategory) || CATEGORIES[0];

  // Download Sample CSV Templates
  const handleDownloadTemplate = (catId: CsvCategory) => {
    const config = CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
    const blob = new Blob([config.templateContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', config.templateFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Parse CSV Client Side
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadSuccessMessage(null);
    setValidationErrors([]);
    setParsedRows([]);

    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r\n|\n/).filter(line => line.trim().length > 0);
      if (lines.length < 2) {
        setValidationErrors(['CSV file is empty or missing data rows']);
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      const errors: string[] = [];

      const missing = currentCategoryConfig.requiredHeaders.filter(req => !headers.includes(req));
      if (missing.length > 0) {
        errors.push(`Missing required CSV column headers: ${missing.join(', ')}`);
        setValidationErrors(errors);
        return;
      }

      // Parse Data Rows
      const rowsData: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        // Regex to split CSV considering quotes
        const values = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(',');
        const cleanedValues = values.map(v => v.trim().replace(/^"|"$/g, ''));
        if (cleanedValues.length < headers.length) continue;

        const rowObj: any = {};
        headers.forEach((h, idx) => {
          rowObj[h] = cleanedValues[idx] || '';
        });
        rowsData.push(rowObj);
      }

      setParsedRows(rowsData);
      setPreviewOpen(true);
    };

    reader.readAsText(file);
  };

  // Submit Parsed CSV to Hostinger MySQL API
  const handleSaveToDatabase = async () => {
    if (parsedRows.length === 0) return;
    setIsSaving(true);

    try {
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          rows: parsedRows,
          fileName,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setUploadSuccessMessage(data.message || 'Successfully saved records to Hostinger MySQL!');
        setPreviewOpen(false);
        setParsedRows([]);
      } else {
        const err = await res.json();
        setValidationErrors([err.error || 'Failed to save to database']);
      }
    } catch (e: any) {
      setValidationErrors([e.message || 'Server network error']);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <UploadCloud className="w-6 h-6 text-emerald-500" /> Enterprise Upload & CSV Validation Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ingest bulk CSV dataset records (Products, Collections, Recycling, Materials, Facilities, Targets, Companies) directly into Hostinger MySQL DB.
          </p>
        </div>
      </div>

      {/* Success Notification Banner */}
      {uploadSuccessMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-300 text-xs font-bold animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{uploadSuccessMessage}</span>
        </div>
      )}

      {/* Category Selector & Template Downloads */}
      <div className="enterprise-panel p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">1. Select CSV Import Category</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Choose dataset type to view governance role expectations and apply strict column validation</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDownloadTemplate(selectedCategory)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" /> Download {currentCategoryConfig.title} Sample (.csv)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setValidationErrors([]);
                setUploadSuccessMessage(null);
              }}
              className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                selectedCategory === cat.id
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold ring-1 ring-emerald-500/50 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100">{cat.title}</h4>
                </div>
                <p className="text-[10px] opacity-80 font-mono truncate">{cat.columns}</p>
              </div>

              <span className={`inline-block text-[9px] px-2 py-0.5 rounded border font-semibold w-fit ${cat.roleColor}`}>
                Uploaded by: {cat.role}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {validationErrors.length > 0 && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl space-y-1 text-rose-700 dark:text-rose-400 text-xs font-semibold">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertCircle className="w-4 h-4 text-rose-500" /> Header Validation Failure:
          </div>
          {validationErrors.map((err, idx) => (
            <p key={idx} className="pl-6">• {err}</p>
          ))}
        </div>
      )}

      {/* Upload Drop Zone */}
      <div className="enterprise-panel p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors text-center space-y-4 relative">
        <input 
          type="file" 
          onChange={handleFileUpload}
          accept=".csv"
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
        />
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
          <UploadCloud className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Upload {selectedCategory} CSV File
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Drag and drop `.csv` file here or click to browse files
          </p>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-emerald-500" /> Preview & Validate CSV Import ({parsedRows.length} rows)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">File: {fileName} | Category: {selectedCategory}</p>
              </div>
              <span className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded font-mono font-bold">
                VALIDATED
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-950 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800 sticky top-0">
                  <tr>
                    {parsedRows.length > 0 && Object.keys(parsedRows[0]).map((key) => (
                      <th key={key} className="py-2.5 px-3 font-bold">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  {parsedRows.slice(0, 10).map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((val: any, vIdx) => (
                        <td key={vIdx} className="py-2 px-3">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500">Showing first {Math.min(parsedRows.length, 10)} of {parsedRows.length} rows</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveToDatabase}
                  disabled={isSaving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer text-xs flex items-center gap-1.5"
                >
                  <Database className="w-4 h-4" />
                  {isSaving ? 'Storing in Hostinger MySQL...' : 'Confirm & Save to MySQL'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
