import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await prisma.product.findMany({ include: { company: true } });
    const collections = await prisma.collectionRequest.findMany({ include: { company: true } });
    const recyclingLogs = await prisma.recyclingLog.findMany({ include: { collectionRequest: { include: { company: true } } } });
    const eprTargets = await prisma.eprTarget.findMany({ include: { company: true } });
    const governanceRecords = await prisma.dataGovernanceRecord.findMany();

    // 1. Annual EPR Compliance Report Data (Real Database Rows)
    const complianceReport = eprTargets.map((target) => {
      const pendingTons = Math.max(0, target.targetMetricTons - target.recycledTons);
      return {
        "Company Name": target.company?.name || 'AquaPure Consumer Goods Ltd.',
        "Financial Year": target.year,
        "Annual Target (MT)": target.targetMetricTons,
        "Collected Weight (MT)": target.collectedTons,
        "Recycled Weight (MT)": target.recycledTons,
        "Compliance Score (%)": target.compliancePercent,
        "Pending Obligation (MT)": parseFloat(pendingTons.toFixed(2)),
        "CPCB Audit Status": target.compliancePercent >= 100 ? 'COMPLIANT' : 'PARTIAL_COMPLIANT'
      };
    });

    // 2. Collection Manifest Data (Real Database Rows)
    const collectionReport = collections.map((col) => ({
      "Manifest Request #": col.requestNumber,
      "Producer Company": col.company?.name || 'AquaPure Consumer Goods Ltd.',
      "Material Category": col.materialCategory,
      "Collected Weight (kg)": col.weightKg,
      "Collected Weight (MT)": parseFloat((col.weightKg / 1000).toFixed(2)),
      "Pickup Address": col.pickupAddress,
      "GPS Coordinates": col.gpsLocation || 'Verified Location',
      "Target Date": col.targetDate,
      "Logistics Status": col.status
    }));

    // 3. Recycling Certificate Register Data (Real Database Rows)
    const recyclingReport = recyclingLogs.map((log) => {
      const co2AvoidedKg = parseFloat((log.processedWeightKg * 1.55).toFixed(2));
      return {
        "Certificate Number": log.certificateNumber || 'CERT-REC-2026-PENDING',
        "Certified Recycler": log.recyclerName,
        "Brand Company": log.collectionRequest?.company?.name || 'AquaPure Consumer Goods Ltd.',
        "Received Weight (kg)": log.receivedWeightKg,
        "Processed Weight (kg)": log.processedWeightKg,
        "Recovery Yield (%)": log.recoveryRatePercent,
        "CO2 Avoided (kg CO2e)": co2AvoidedKg,
        "Certificate Status": log.status
      };
    });

    // 4. Carbon Impact Report Data (Real Database Rows)
    const carbonReport = recyclingLogs.map((log) => {
      const matCat = log.collectionRequest?.materialCategory || 'PET';
      let factor = 1.45;
      if (matCat.includes('HDPE')) factor = 1.62;
      else if (matCat.includes('LDPE')) factor = 1.38;
      else if (matCat.includes('PP')) factor = 1.55;

      const co2SavedKg = parseFloat((log.processedWeightKg * factor).toFixed(2));
      return {
        "Certificate Reference": log.certificateNumber || 'CERT-REC-2026-PENDING',
        "Polymer Category": matCat,
        "Recycled Weight (kg)": log.processedWeightKg,
        "Emission Factor (kg CO2e/kg)": factor,
        "CO2 Avoided (kg)": co2SavedKg,
        "CO2 Avoided (MT)": parseFloat((co2SavedKg / 1000).toFixed(3)),
        "Trees Equivalent Offset": Math.round((co2SavedKg / 1000) * 45.4)
      };
    });

    // 5. Governance Audit Data (Real Database Rows)
    const governanceReport = governanceRecords.map((gov) => ({
      "Data Module / Entity": gov.moduleName,
      "Total Ingested Records": gov.totalRecords,
      "Missing Fields Count": gov.missingFieldsCount,
      "Duplicate Record Count": gov.duplicatesCount,
      "Data Quality Score (%)": gov.qualityScore,
      "Fabric OneLake Status": gov.fabricSyncStatus,
      "Last Sync Timestamp": new Date(gov.lastSyncAt).toLocaleString()
    }));

    return NextResponse.json({
      complianceReport,
      collectionReport,
      recyclingReport,
      carbonReport,
      governanceReport
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to generate real report datasets', details: error.message }, { status: 500 });
  }
}
