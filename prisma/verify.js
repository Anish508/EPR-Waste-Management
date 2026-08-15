const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verify() {
  console.log('Running validation checks on seeded data...');
  let errors = [];

  const companies = await prisma.company.findMany();
  const eprTargets = await prisma.eprTarget.findMany();
  const products = await prisma.product.findMany();
  const collectionRequests = await prisma.collectionRequest.findMany();
  const recyclingLogs = await prisma.recyclingLog.findMany();

  console.log(`- Companies count: ${companies.length} (Target: 10-15)`);
  console.log(`- EPR Targets count: ${eprTargets.length} (Target: 40-60)`);
  console.log(`- Products count: ${products.length} (Target: 50-120)`);
  console.log(`- Collection Requests count: ${collectionRequests.length} (Target: 80-150)`);
  console.log(`- Recycling Logs count: ${recyclingLogs.length} (Target: 50-120)`);

  if (companies.length < 10 || companies.length > 15) errors.push(`Company count ${companies.length} outside 10-15 range`);
  if (eprTargets.length < 40 || eprTargets.length > 60) errors.push(`EPR target count ${eprTargets.length} outside 40-60 range`);
  if (products.length < 50 || products.length > 120) errors.push(`Product count ${products.length} outside 50-120 range`);
  if (collectionRequests.length < 80 || collectionRequests.length > 150) errors.push(`Collection request count ${collectionRequests.length} outside 80-150 range`);
  if (recyclingLogs.length < 50 || recyclingLogs.length > 120) errors.push(`Recycling log count ${recyclingLogs.length} outside 50-120 range`);

  // Check EPR targets per company/year
  const compYears = new Map();
  for (const t of eprTargets) {
    const key = `${t.companyId}_${t.year}`;
    if (compYears.has(key)) errors.push(`Duplicate EPR target for companyId ${t.companyId} and year ${t.year}`);
    compYears.set(key, true);

    // Invariant check: recycledTons <= collectedTons
    if (t.recycledTons > t.collectedTons) {
      errors.push(`EPR target ID ${t.id}: recycledTons (${t.recycledTons}) exceeds collectedTons (${t.collectedTons})`);
    }

    // Math check: compliancePercent
    const expectedCompliance = Math.round((t.recycledTons / t.targetMetricTons) * 100 * 100) / 100;
    if (Math.abs(t.compliancePercent - expectedCompliance) > 0.05) {
      errors.push(`EPR target ID ${t.id}: compliancePercent ${t.compliancePercent} mismatch with calculated ${expectedCompliance}`);
    }
  }

  // Check for 4 years for each company
  for (const c of companies) {
    for (const year of [2023, 2024, 2025, 2026]) {
      if (!compYears.has(`${c.id}_${year}`)) {
        errors.push(`Company ${c.name} missing EPR target for year ${year}`);
      }
    }
  }

  // Check Recycling logs math invariant: processedWeightKg <= receivedWeightKg
  for (const r of recyclingLogs) {
    if (r.processedWeightKg > r.receivedWeightKg) {
      errors.push(`Recycling log ID ${r.id}: processedWeightKg (${r.processedWeightKg}) exceeds receivedWeightKg (${r.receivedWeightKg})`);
    }

    const expectedYield = Math.round((r.processedWeightKg / r.receivedWeightKg) * 100 * 100) / 100;
    if (Math.abs(r.recoveryRatePercent - expectedYield) > 0.05) {
      errors.push(`Recycling log ID ${r.id}: recoveryRatePercent ${r.recoveryRatePercent} mismatch with calculated ${expectedYield}`);
    }
  }

  // Check orphan records / invalid foreign keys
  const companyIds = new Set(companies.map(c => c.id));
  for (const p of products) {
    if (!companyIds.has(p.companyId)) errors.push(`Product ${p.id} has invalid companyId ${p.companyId}`);
  }
  for (const col of collectionRequests) {
    if (!companyIds.has(col.companyId)) errors.push(`Collection request ${col.id} has invalid companyId ${col.companyId}`);
  }

  const colReqIds = new Set(collectionRequests.map(col => col.id));
  for (const r of recyclingLogs) {
    if (!colReqIds.has(r.collectionRequestId)) errors.push(`Recycling log ${r.id} has invalid collectionRequestId ${r.collectionRequestId}`);
  }

  if (errors.length === 0) {
    console.log('\n✅ ALL VALIDATION CHECKS PASSED PERFECTLY!');
  } else {
    console.error('\n❌ VALIDATION ERRORS FOUND:');
    errors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }
}

verify()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
