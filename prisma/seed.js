const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CircularIQ database with realistic enterprise data for Fabric & ML analytics pipeline...');

  // 1. Clean existing records in reverse dependency order
  console.log('Cleaning existing records...');
  await prisma.auditLog.deleteMany();
  await prisma.dataGovernanceRecord.deleteMany();
  await prisma.recyclingLog.deleteMany();
  await prisma.collectionRequest.deleteMany();
  await prisma.product.deleteMany();
  await prisma.businessUnit.deleteMany();
  await prisma.eprTarget.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.material.deleteMany();

  // 2. Seed Materials Master Data
  console.log('Seeding Master Materials...');
  const materials = await Promise.all([
    prisma.material.create({
      data: {
        name: 'Polyethylene Terephthalate',
        code: 'PET',
        category: 'Rigid Plastic',
        emissionFactor: 1.45, // kg CO2 saved per kg recycled
        recyclingFactor: 88.5,
        description: 'Beverage bottles, food containers, synthetic fibers'
      }
    }),
    prisma.material.create({
      data: {
        name: 'High-Density Polyethylene',
        code: 'HDPE',
        category: 'Rigid Plastic',
        emissionFactor: 1.62,
        recyclingFactor: 85.0,
        description: 'Milk jugs, detergent bottles, shampoo containers'
      }
    }),
    prisma.material.create({
      data: {
        name: 'Low-Density Polyethylene',
        code: 'LDPE',
        category: 'Flexible Plastic',
        emissionFactor: 1.38,
        recyclingFactor: 75.0,
        description: 'Grocery bags, shrink wrap, squeeze bottles'
      }
    }),
    prisma.material.create({
      data: {
        name: 'Polypropylene',
        code: 'PP',
        category: 'Rigid & Flexible',
        emissionFactor: 1.55,
        recyclingFactor: 82.0,
        description: 'Yogurt cups, bottle caps, automotive parts, woven sacks'
      }
    }),
    prisma.material.create({
      data: {
        name: 'Polyvinyl Chloride',
        code: 'PVC',
        category: 'Rigid Plastic',
        emissionFactor: 1.80,
        recyclingFactor: 60.0,
        description: 'Pipes, window frames, medical tubing, cable insulation'
      }
    }),
    prisma.material.create({
      data: {
        name: 'Polystyrene',
        code: 'PS',
        category: 'Rigid & Foam',
        emissionFactor: 2.10,
        recyclingFactor: 65.0,
        description: 'Disposable cutlery, CD cases, styrofoam packaging'
      }
    })
  ]);

  // 3. Seed Organizations
  console.log('Seeding Organizations...');
  const agencies = await Promise.all([
    prisma.organization.create({
      data: { name: 'EcoLogistics Waste Solutions', type: 'CollectionAgency', code: 'ORG-COL-001' }
    }),
    prisma.organization.create({
      data: { name: 'GreenCycle Recovery Services', type: 'CollectionAgency', code: 'ORG-COL-002' }
    }),
    prisma.organization.create({
      data: { name: 'CleanIndia Earth Logistics', type: 'CollectionAgency', code: 'ORG-COL-003' }
    })
  ]);

  const recyclers = await Promise.all([
    prisma.organization.create({
      data: { name: 'RePoly CleanTech Industries', type: 'Recycler', code: 'ORG-REC-001' }
    }),
    prisma.organization.create({
      data: { name: 'EcoPlast Processing Hub', type: 'Recycler', code: 'ORG-REC-002' }
    }),
    prisma.organization.create({
      data: { name: 'BioMaterial Recyclers India', type: 'Recycler', code: 'ORG-REC-003' }
    })
  ]);

  // 4. Create Brand Organizations & Companies (12 total)
  console.log('Seeding Brand Companies...');
  const companyDataList = [
    { name: 'AquaPure Consumer Goods Ltd.', code: 'ORG-BRD-001', eprReg: 'EPR-2026-FMCG-88491', gst: '27AAACA1231A1Z1', target: 1250.0 },
    { name: 'VedaCare Personal Products', code: 'ORG-BRD-002', eprReg: 'EPR-2026-PERS-10002', gst: '27AAACV1232A1Z2', target: 2500.0 },
    { name: 'EcoClean FMCG India', code: 'ORG-BRD-003', eprReg: 'EPR-2026-FMCG-10003', gst: '27AAACE1233A1Z3', target: 3600.0 },
    { name: 'MetroBeverages Corporation', code: 'ORG-BRD-004', eprReg: 'EPR-2026-BEV-10004', gst: '27AAACM1234A1Z4', target: 5200.0 },
    { name: 'GreenTech Packaging Solutions', code: 'ORG-BRD-005', eprReg: 'EPR-2026-PKG-10005', gst: '27AAACG1235A1Z5', target: 1800.0 },
    { name: 'Apex Consumer Care', code: 'ORG-BRD-006', eprReg: 'EPR-2026-CPG-10006', gst: '27AAACA1236A1Z6', target: 3500.0 },
    { name: 'Himalayan Nectar Organics', code: 'ORG-BRD-007', eprReg: 'EPR-2026-FOOD-10007', gst: '27AAACH1237A1Z7', target: 1200.0 },
    { name: 'SunGlow Foods & Snacks', code: 'ORG-BRD-008', eprReg: 'EPR-2026-SNK-10008', gst: '27AAACS1238A1Z8', target: 4200.0 },
    { name: 'UrbanFresh Dairy & Goods', code: 'ORG-BRD-009', eprReg: 'EPR-2026-DRY-10009', gst: '27AAACU1239A1Z9', target: 2400.0 },
    { name: 'Zenith Pharma & Packaging', code: 'ORG-BRD-010', eprReg: 'EPR-2026-PHAR-10010', gst: '27AAACZ1240A1Z0', target: 1500.0 },
    { name: 'Bharat Agro Tech Products', code: 'ORG-BRD-011', eprReg: 'EPR-2026-AGRO-10011', gst: '27AAACB1241A1Z1', target: 2600.0 },
    { name: 'Vanguard Consumer Logistics', code: 'ORG-BRD-012', eprReg: 'EPR-2026-LOG-10012', gst: '27AAACV1242A1Z2', target: 4800.0 }
  ];

  const companies = [];
  for (const c of companyDataList) {
    const brandOrg = await prisma.organization.create({
      data: { name: c.name, type: 'BrandOwner', code: c.code }
    });

    const company = await prisma.company.create({
      data: {
        name: c.name,
        eprRegNumber: c.eprReg,
        gstNumber: c.gst,
        organizationId: brandOrg.id,
        annualTargetTons: c.target,
        status: 'ACTIVE'
      }
    });

    companies.push(company);

    // Business units per company
    await prisma.businessUnit.createMany({
      data: [
        { name: `${c.name.split(' ')[0]} Northern Plant`, type: 'Plant', location: 'Noida, UP', companyId: company.id },
        { name: `${c.name.split(' ')[0]} Western Hub`, type: 'Plant', location: 'Taloja, Maharashtra', companyId: company.id },
        { name: `${c.name.split(' ')[0]} Regional Warehouse`, type: 'Warehouse', location: 'Nagpur, MH', companyId: company.id }
      ]
    });
  }

  // 5. Seed Platform Admin and Company Users
  console.log('Seeding Users...');
  await prisma.user.createMany({
    data: [
      { name: 'Sarah Jenkins (Platform Admin)', email: 'admin@circulariq.io', role: 'SUPER_ADMIN' },
      { name: 'David Miller (EPR Lead)', email: 'david.m@aquapure.com', role: 'COMPANY_ADMIN', organizationId: companies[0].organizationId },
      { name: 'Rajesh Kumar (Operations)', email: 'rajesh@ecologistics.com', role: 'COLLECTION_AGENCY', organizationId: agencies[0].id },
      { name: 'Elena Rostova (Quality Head)', email: 'elena@repoly.com', role: 'RECYCLER', organizationId: recyclers[0].id },
      { name: 'Dr. Aris Vance (CPCB Officer)', email: 'aris.vance@cpcb.gov.in', role: 'COMPLIANCE_OFFICER' },
    ]
  });

  // 6. Seed EPR Targets (Years 2023, 2024, 2025, 2026 for each of the 12 companies = 48 records)
  console.log('Seeding EPR Targets (2023-2026)...');
  const eprTargetProfiles = [
    // Company 0: AquaPure (Steadily Improving)
    [
      { year: 2023, target: 1000.0, collected: 710.0, recycled: 654.0 },
      { year: 2024, target: 1100.0, collected: 920.0, recycled: 860.2 },
      { year: 2025, target: 1200.0, collected: 1110.0, recycled: 1062.0 },
      { year: 2026, target: 1250.0, collected: 1240.0, recycled: 1210.0 },
    ],
    // Company 1: VedaCare (High Compliance)
    [
      { year: 2023, target: 2000.0, collected: 1850.0, recycled: 1760.0 },
      { year: 2024, target: 2200.0, collected: 2080.0, recycled: 2013.0 },
      { year: 2025, target: 2400.0, collected: 2320.0, recycled: 2260.8 },
      { year: 2026, target: 2500.0, collected: 2480.0, recycled: 2452.5 },
    ],
    // Company 2: EcoClean (Overachiever / High Yield)
    [
      { year: 2023, target: 3000.0, collected: 2880.0, recycled: 2775.0 },
      { year: 2024, target: 3200.0, collected: 3310.0, recycled: 3244.8 },
      { year: 2025, target: 3400.0, collected: 3650.0, recycled: 3597.2 },
      { year: 2026, target: 3600.0, collected: 3950.0, recycled: 3895.2 },
    ],
    // Company 3: MetroBeverages (High Volume, Growing)
    [
      { year: 2023, target: 4500.0, collected: 3000.0, recycled: 2704.5 },
      { year: 2024, target: 4800.0, collected: 3680.0, recycled: 3422.4 },
      { year: 2025, target: 5000.0, collected: 4300.0, recycled: 4100.0 },
      { year: 2026, target: 5200.0, collected: 4800.0, recycled: 4648.8 },
    ],
    // Company 4: GreenTech (Lagging / Struggling)
    [
      { year: 2023, target: 1500.0, collected: 850.0, recycled: 780.0 },
      { year: 2024, target: 1600.0, collected: 1000.0, recycled: 934.4 },
      { year: 2025, target: 1700.0, collected: 1120.0, recycled: 1040.4 },
      { year: 2026, target: 1800.0, collected: 1240.0, recycled: 1166.4 },
    ],
    // Company 5: Apex Consumer Care (Declining Compliance Trend)
    [
      { year: 2023, target: 2800.0, collected: 2500.0, recycled: 2380.0 },
      { year: 2024, target: 3000.0, collected: 2420.0, recycled: 2295.0 },
      { year: 2025, target: 3200.0, collected: 2300.0, recycled: 2179.2 },
      { year: 2026, target: 3500.0, collected: 2200.0, recycled: 2082.5 },
    ],
    // Company 6: Himalayan Nectar (Consistent High Achiever)
    [
      { year: 2023, target: 900.0, collected: 780.0, recycled: 730.8 },
      { year: 2024, target: 1000.0, collected: 910.0, recycled: 875.0 },
      { year: 2025, target: 1100.0, collected: 1050.0, recycled: 1023.0 },
      { year: 2026, target: 1200.0, collected: 1190.0, recycled: 1168.8 },
    ],
    // Company 7: SunGlow Foods (Rapid Turnaround Improvement)
    [
      { year: 2023, target: 3500.0, collected: 1850.0, recycled: 1697.5 },
      { year: 2024, target: 3800.0, collected: 2680.0, recycled: 2546.0 },
      { year: 2025, target: 4000.0, collected: 3500.0, recycled: 3380.0 },
      { year: 2026, target: 4200.0, collected: 4100.0, recycled: 3998.4 },
    ],
    // Company 8: UrbanFresh Dairy (Moderate Constant)
    [
      { year: 2023, target: 1800.0, collected: 1350.0, recycled: 1260.0 },
      { year: 2024, target: 2000.0, collected: 1580.0, recycled: 1484.0 },
      { year: 2025, target: 2200.0, collected: 1820.0, recycled: 1749.0 },
      { year: 2026, target: 2400.0, collected: 2050.0, recycled: 1994.4 },
    ],
    // Company 9: Zenith Pharma (Regulated High Compliance)
    [
      { year: 2023, target: 1200.0, collected: 1180.0, recycled: 1140.0 },
      { year: 2024, target: 1300.0, collected: 1310.0, recycled: 1271.4 },
      { year: 2025, target: 1400.0, collected: 1460.0, recycled: 1429.4 },
      { year: 2026, target: 1500.0, collected: 1590.0, recycled: 1567.5 },
    ],
    // Company 10: Bharat Agro Tech (Fluctuating Compliance)
    [
      { year: 2023, target: 2200.0, collected: 1300.0, recycled: 1210.0 },
      { year: 2024, target: 2400.0, collected: 1720.0, recycled: 1636.8 },
      { year: 2025, target: 2500.0, collected: 1580.0, recycled: 1485.0 },
      { year: 2026, target: 2600.0, collected: 1800.0, recycled: 1716.0 },
    ],
    // Company 11: Vanguard Logistics (Top Tier Overachiever)
    [
      { year: 2023, target: 4000.0, collected: 3700.0, recycled: 3576.0 },
      { year: 2024, target: 4300.0, collected: 4180.0, recycled: 4067.8 },
      { year: 2025, target: 4600.0, collected: 4750.0, recycled: 4655.2 },
      { year: 2026, target: 4800.0, collected: 5150.0, recycled: 5088.0 },
    ]
  ];

  for (let i = 0; i < companies.length; i++) {
    const comp = companies[i];
    const profiles = eprTargetProfiles[i];

    for (const p of profiles) {
      const compliance = Math.round((p.recycled / p.target) * 100 * 100) / 100;
      await prisma.eprTarget.create({
        data: {
          companyId: comp.id,
          year: p.year,
          targetMetricTons: p.target,
          collectedTons: p.collected,
          recycledTons: p.recycled,
          compliancePercent: compliance
        }
      });
    }
  }

  // 7. Seed Products (7 products per company = 84 total products)
  console.log('Seeding Products (84 total SKUs)...');
  const productTemplates = [
    [
      { name: 'Natural Spring Water 500ml', skuSuffix: 'WTR-500', mat: 'PET', wt: 18.5, units: 12000000 },
      { name: 'Sparkling Lemon 1L', skuSuffix: 'SPK-1000', mat: 'PET', wt: 32.0, units: 6500000 },
      { name: 'Liquid Detergent Container 2L', skuSuffix: 'DET-2000', mat: 'HDPE', wt: 85.0, units: 4200000 },
      { name: 'Multi-Layer Snack Pouch 100g', skuSuffix: 'SNK-100', mat: 'LDPE', wt: 8.2, units: 18500000 },
      { name: 'NutriYogurt Tub 200g', skuSuffix: 'YOG-200', mat: 'PP', wt: 14.0, units: 8000000 },
      { name: 'Fruit Juice Bottle 250ml', skuSuffix: 'JCE-250', mat: 'PET', wt: 15.0, units: 9500000 },
      { name: 'Outer Shrink Wrap 12-Pack', skuSuffix: 'WRP-12', mat: 'LDPE', wt: 45.0, units: 3000000 }
    ],
    [
      { name: 'Herbal Shampoo Bottle 250ml', skuSuffix: 'SHM-250', mat: 'HDPE', wt: 28.0, units: 8500000 },
      { name: 'Nourishing Lotion 500ml', skuSuffix: 'LTI-500', mat: 'HDPE', wt: 48.0, units: 5200000 },
      { name: 'Day Cream Jar 100g', skuSuffix: 'CRM-100', mat: 'PP', wt: 22.0, units: 4100000 },
      { name: 'Beauty Soap Wrapper', skuSuffix: 'SOP-WRP', mat: 'LDPE', wt: 3.5, units: 22000000 },
      { name: 'Hair Oil Bottle 200ml', skuSuffix: 'OIL-200', mat: 'PET', wt: 20.0, units: 11000000 },
      { name: 'Face Scrub Tube 150g', skuSuffix: 'SCB-150', mat: 'PP', wt: 18.5, units: 6300000 },
      { name: 'Cleansing Foam Bottle 150ml', skuSuffix: 'FCM-150', mat: 'PET', wt: 24.0, units: 4800000 }
    ]
  ];

  let totalProductsCreated = 0;
  for (let i = 0; i < companies.length; i++) {
    const comp = companies[i];
    const prefix = comp.name.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();
    const tpl = productTemplates[i % productTemplates.length];

    for (let j = 0; j < tpl.length; j++) {
      const p = tpl[j];
      const sku = `${prefix}-${p.skuSuffix}-${i + 1}`;
      await prisma.product.create({
        data: {
          name: `${comp.name.split(' ')[0]} ${p.name}`,
          sku: sku,
          companyId: comp.id,
          packagingMaterial: p.mat,
          plasticWeightGrams: p.wt,
          unitsSoldAnnual: p.units
        }
      });
      totalProductsCreated++;
    }
  }

  // 8. Seed Collection Requests & Recycling Logs
  console.log('Seeding Collection Requests & Recycling Logs...');
  const materialCategories = [
    'PET Bottles & Rigid Containers',
    'HDPE Containers & Jugs',
    'LDPE Films & Packaging',
    'PP Caps, Closures & Trays',
    'PVC Pipes & Industrial Sheets',
    'PS Foam & Thermoformed Cups'
  ];

  const addresses = [
    'Taloja Industrial Zone, Sector 4, Navi Mumbai',
    'Phase 2 Industrial Area, Greater Noida, UP',
    'Nagpur Logistics Park, Wardha Road, MH',
    'Sriperumbudur Industrial Estate, Chennai, TN',
    'Sanand GIDC Industrial Estate, Gujarat',
    'Baddi Packaging Hub, Solan, Himachal Pradesh'
  ];

  let reqCounter = 1;
  let certCounter = 1000;
  let totalCollectionRequests = 0;
  let totalRecyclingLogs = 0;

  for (let i = 0; i < companies.length; i++) {
    const comp = companies[i];

    // Create 9 collection requests per company (108 total)
    for (let k = 0; k < 9; k++) {
      const reqNum = `REQ-20${23 + (k % 4)}-${String(reqCounter++).padStart(4, '0')}`;
      const matCat = materialCategories[k % materialCategories.length];
      const agency = agencies[k % agencies.length];
      const weight = Math.round((5000 + (k * 2700) + (i * 850)) * 10) / 10;
      const targetYear = 2023 + (k % 4);
      const targetMonth = String((k % 12) + 1).padStart(2, '0');
      const targetDate = `${targetYear}-${targetMonth}-15`;

      let status = 'VERIFIED';
      let completedDate = `${targetYear}-${targetMonth}-18`;

      if (k === 7) {
        status = 'IN_TRANSIT';
        completedDate = null;
      } else if (k === 8) {
        status = 'PENDING';
        completedDate = null;
      }

      const colReq = await prisma.collectionRequest.create({
        data: {
          requestNumber: reqNum,
          companyId: comp.id,
          agencyId: agency.id,
          materialCategory: matCat,
          weightKg: weight,
          status: status,
          gpsLocation: `19.${760 + k}° N, 72.${8777 + i}° E`,
          photos: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600',
          documentUrl: `/docs/manifest-${reqNum.toLowerCase()}.pdf`,
          pickupAddress: addresses[k % addresses.length],
          targetDate: targetDate,
          completedDate: completedDate
        }
      });
      totalCollectionRequests++;

      // Create RecyclingLog for VERIFIED requests
      if (status === 'VERIFIED') {
        const recycler = recyclers[k % recyclers.length];
        const yieldFactor = 0.86 + ((k % 10) * 0.012); // Yield between ~86% and 97%
        const processedWeight = Math.round(weight * yieldFactor * 10) / 10;
        const recoveryRate = Math.round((processedWeight / weight) * 100 * 100) / 100;
        const certNum = `CERT-REC-${targetYear}-${certCounter++}`;

        await prisma.recyclingLog.create({
          data: {
            collectionRequestId: colReq.id,
            recyclerName: `${recycler.name} Unit ${(k % 3) + 1}`,
            receivedWeightKg: weight,
            processedWeightKg: processedWeight,
            recoveryRatePercent: recoveryRate,
            certificateNumber: certNum,
            certificateUrl: `/certs/${certNum.toLowerCase()}.pdf`,
            status: 'AUDITED',
            processedDate: new Date(`${targetYear}-${targetMonth}-22`)
          }
        });
        totalRecyclingLogs++;
      }
    }
  }

  // 9. Data Governance & Audit Logs
  console.log('Seeding Data Governance & Audit Logs...');
  await prisma.dataGovernanceRecord.createMany({
    data: [
      { moduleName: 'Company Master', totalRecords: companies.length, missingFieldsCount: 0, duplicatesCount: 0, qualityScore: 100.0, fabricSyncStatus: 'GOLD_AGGREGATED' },
      { moduleName: 'Materials & Emission Factors', totalRecords: materials.length, missingFieldsCount: 0, duplicatesCount: 0, qualityScore: 100.0, fabricSyncStatus: 'GOLD_AGGREGATED' },
      { moduleName: 'Products & SKUs', totalRecords: totalProductsCreated, missingFieldsCount: 0, duplicatesCount: 0, qualityScore: 99.4, fabricSyncStatus: 'SILVER_READY' },
      { moduleName: 'Waste Collection Logs', totalRecords: totalCollectionRequests, missingFieldsCount: 2, duplicatesCount: 0, qualityScore: 98.8, fabricSyncStatus: 'SILVER_READY' },
      { moduleName: 'Recycling Certificates', totalRecords: totalRecyclingLogs, missingFieldsCount: 0, duplicatesCount: 0, qualityScore: 100.0, fabricSyncStatus: 'SILVER_READY' }
    ]
  });

  await prisma.auditLog.createMany({
    data: [
      { action: 'SEED_ENTERPRISE_DATA', performedBy: 'admin@circulariq.io', role: 'SUPER_ADMIN', details: `Seeded ${companies.length} companies, 48 EPR targets, ${totalProductsCreated} products, ${totalCollectionRequests} collections, ${totalRecyclingLogs} recycling logs.` },
      { action: 'FABRIC_SYNC_INITIATED', performedBy: 'admin@circulariq.io', role: 'SUPER_ADMIN', details: 'Triggered incremental watermark sync for Bronze -> Silver -> Gold Fabric pipeline.' }
    ]
  });

  console.log('---------------------------------------------------------');
  console.log('Seeding Summary:');
  console.log(`- Companies: ${companies.length}`);
  console.log(`- EPR Targets: ${companies.length * 4} (covering 2023, 2024, 2025, 2026)`);
  console.log(`- Products: ${totalProductsCreated}`);
  console.log(`- Collection Requests: ${totalCollectionRequests}`);
  console.log(`- Recycling Logs: ${totalRecyclingLogs}`);
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
