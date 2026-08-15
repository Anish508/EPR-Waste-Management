const fs = require('fs');
const path = require('path');

console.log('Generating high-quality 250-row CSV enterprise datasets...');

// Brand names generator
const brandPrefixes = [
  'AquaPure', 'VedaCare', 'EcoClean', 'MetroBeverages', 'GreenTech', 'Apex', 
  'Himalayan Nectar', 'SunGlow', 'UrbanFresh', 'Zenith', 'Bharat Agro', 'Vanguard',
  'PureLife', 'BioOrganics', 'ClearStream', 'FreshBlend', 'EcoShield', 'NutriMax',
  'OptimaCare', 'PrimePack', 'ProActive', 'RoyalFoods', 'SafeGuard', 'TerraClean', 'UltraFresh'
];
const brandSuffixes = ['Consumer Goods Ltd.', 'Personal Products', 'FMCG India', 'Corporation', 'Packaging Solutions', 'Consumer Care'];

// Generate 250 Companies
const companiesRows = ['name,eprRegNumber,gstNumber,annualTargetTons,status'];
const companyNames = [];
for (let i = 1; i <= 250; i++) {
  const p = brandPrefixes[(i - 1) % brandPrefixes.length];
  const s = brandSuffixes[(i - 1) % brandSuffixes.length];
  const name = `${p} ${s} #${i}`;
  companyNames.push(name);
  const eprReg = `EPR-CPCB-2026-${String(i).padStart(5, '0')}`;
  const gst = `27AAAC${String(1000 + i).padStart(4, '0')}A1Z${(i % 9) + 1}`;
  const target = Math.round((500 + (i * 45.5)) * 10) / 10;
  const status = i % 15 === 0 ? 'UNDER_AUDIT' : (i % 20 === 0 ? 'PENDING_APPROVAL' : 'ACTIVE');
  companiesRows.push(`"${name}",${eprReg},${gst},${target},${status}`);
}

// Generate 250 EPR Targets (companyName, year, targetMetricTons, collectedTons, recycledTons, compliancePercent)
const eprTargetsRows = ['companyName,year,targetMetricTons,collectedTons,recycledTons,compliancePercent'];
for (let i = 1; i <= 250; i++) {
  const compName = companyNames[(i - 1) % companyNames.length];
  const year = 2023 + (i % 4);
  const target = Math.round((800 + (i * 35.2)) * 10) / 10;
  const collectedFactor = 0.65 + ((i % 35) * 0.012); // 65% to ~107%
  const collected = Math.round(target * collectedFactor * 10) / 10;
  const yieldFactor = 0.90 + ((i % 10) * 0.008); // 90% to ~97%
  const recycled = Math.min(collected, Math.round(collected * yieldFactor * 10) / 10);
  const compliance = Math.round((recycled / target) * 100 * 10) / 10;
  eprTargetsRows.push(`"${compName}",${year},${target},${collected},${recycled},${compliance}`);
}

// Generate 250 Products (name, sku, packagingMaterial, plasticWeightGrams, unitsSoldAnnual)
const materials = ['PET', 'HDPE', 'LDPE', 'PP', 'PVC', 'PS'];
const prodTypes = ['Beverage Bottle', 'Shampoo Container', 'Snack Pouch', 'Detergent Jug', 'Yogurt Tub', 'Shrink Film'];
const productsRows = ['name,sku,packagingMaterial,plasticWeightGrams,unitsSoldAnnual'];
for (let i = 1; i <= 250; i++) {
  const mat = materials[i % materials.length];
  const type = prodTypes[i % prodTypes.length];
  const pName = `${brandPrefixes[(i - 1) % brandPrefixes.length]} ${type} ${i}`;
  const sku = `SKU-2026-${String(i).padStart(5, '0')}`;
  const wt = Math.round((8.0 + (i * 0.45)) * 10) / 10;
  const units = (100 + (i * 50)) * 1000;
  productsRows.push(`"${pName}",${sku},${mat},${wt},${units}`);
}

// Generate 250 Collection Requests (requestNumber, materialCategory, weightKg, pickupAddress, targetDate, gpsLocation)
const categories = [
  'PET Bottles & Rigid Containers',
  'HDPE Containers & Jugs',
  'LDPE Films & Packaging',
  'PP Caps, Closures & Trays',
  'PVC Pipes & Industrial Sheets',
  'PS Foam & Thermoformed Cups'
];
const cities = ['Mumbai, MH', 'Noida, UP', 'Nagpur, MH', 'Chennai, TN', 'Ahmedabad, GJ', 'Solan, HP'];
const collectionsRows = ['requestNumber,materialCategory,weightKg,pickupAddress,targetDate,gpsLocation'];
for (let i = 1; i <= 250; i++) {
  const reqNum = `REQ-2026-${String(i + 1000).padStart(5, '0')}`;
  const cat = categories[i % categories.length];
  const weight = Math.round((5000 + (i * 140)) * 10) / 10;
  const addr = `Industrial Zone Sector ${(i % 10) + 1}, ${cities[i % cities.length]}`;
  const month = String((i % 12) + 1).padStart(2, '0');
  const day = String((i % 28) + 1).padStart(2, '0');
  const date = `2026-${month}-${day}`;
  const gps = `19.${760 + (i % 50)}° N, 72.${8777 + (i % 50)}° E`;
  collectionsRows.push(`${reqNum},"${cat}",${weight},"${addr}",${date},"${gps}"`);
}

// Generate 250 Recycling Logs (collectionRequestNumber, recyclerName, receivedWeightKg, processedWeightKg)
const recyclers = ['RePoly CleanTech Unit 1', 'EcoPlast Hub Unit 2', 'BioMaterial Recyclers Unit 3', 'GreenLoop Reprocessing Unit 4'];
const recyclingRows = ['collectionRequestNumber,recyclerName,receivedWeightKg,processedWeightKg'];
for (let i = 1; i <= 250; i++) {
  const reqNum = `REQ-2026-${String(i + 1000).padStart(5, '0')}`;
  const recycler = recyclers[i % recyclers.length];
  const received = Math.round((5000 + (i * 140)) * 10) / 10;
  const yieldPct = 0.85 + ((i % 12) * 0.01); // 85% to 96%
  const processed = Math.round(received * yieldPct * 10) / 10;
  recyclingRows.push(`${reqNum},"${recycler}",${received},${processed}`);
}

// Write to files in root and dummy_csv_files
const filesToUpdate = [
  { name: 'companies_upload_250.csv', content: companiesRows.join('\n') },
  { name: 'epr_targets_upload_250.csv', content: eprTargetsRows.join('\n') },
  { name: 'products_upload_250.csv', content: productsRows.join('\n') },
  { name: 'collections_upload_250.csv', content: collectionsRows.join('\n') },
  { name: 'recycling_upload_250.csv', content: recyclingRows.join('\n') }
];

const rootDir = path.resolve(__dirname, '..');
const dummyDir = path.resolve(rootDir, 'dummy_csv_files');

if (!fs.existsSync(dummyDir)) {
  fs.mkdirSync(dummyDir, { recursive: true });
}

for (const f of filesToUpdate) {
  const rootPath = path.join(rootDir, f.name);
  const dummyPath = path.join(dummyDir, f.name);
  
  fs.writeFileSync(rootPath, f.content, 'utf8');
  fs.writeFileSync(dummyPath, f.content, 'utf8');
  console.log(`Updated ${f.name} in root and dummy_csv_files/`);
}

console.log('CSV datasets updated successfully with 100% realistic and mathematically consistent records!');
