import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await prisma.product.findMany();
    const collections = await prisma.collectionRequest.findMany({
      include: { company: true }
    });
    const recyclingLogs = await prisma.recyclingLog.findMany({
      include: { collectionRequest: true }
    });
    const eprTargets2026 = await prisma.eprTarget.findMany({ where: { year: 2026 } });
    const targetTons = eprTargets2026.length > 0 
      ? parseFloat(eprTargets2026.reduce((sum, t) => sum + t.targetMetricTons, 0).toFixed(2))
      : 34550.0;

    const recentAuditLogs = await prisma.auditLog.findMany({
      take: 8,
      orderBy: { timestamp: 'desc' }
    });
    const governanceRecords = await prisma.dataGovernanceRecord.findMany();

    // Aggregations
    const productsCount = products.length;
    const collectionsCount = collections.length;
    const recyclingCount = recyclingLogs.length;

    const totalPlasticIntroducedKg = products.reduce(
      (sum, p) => sum + (p.plasticWeightGrams * p.unitsSoldAnnual) / 1000,
      0
    );
    const totalPlasticIntroducedTons = parseFloat((totalPlasticIntroducedKg / 1000).toFixed(2));

    const wasteCollectedKg = collections.reduce((sum, c) => sum + c.weightKg, 0);
    const wasteCollectedTons = parseFloat((wasteCollectedKg / 1000).toFixed(2));

    const wasteRecycledKg = recyclingLogs.reduce((sum, r) => sum + r.processedWeightKg, 0);
    const wasteRecycledTons = parseFloat((wasteRecycledKg / 1000).toFixed(2));

    const compliancePercent = targetTons > 0 ? parseFloat(((wasteRecycledTons / targetTons) * 100).toFixed(2)) : 0;
    const recoveryYieldPercent = wasteCollectedTons > 0 ? parseFloat(((wasteRecycledTons / wasteCollectedTons) * 100).toFixed(2)) : 0;

    const co2AvoidedTons = parseFloat((wasteRecycledTons * 1.55).toFixed(2));

    // Dynamic Monthly Collection & Recycling Trends
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap: Record<string, { collectedKg: number; recycledKg: number }> = {};

    monthNames.forEach((m) => {
      monthlyMap[m] = { collectedKg: 0, recycledKg: 0 };
    });

    collections.forEach((c) => {
      const dateVal = c.targetDate || c.completedDate || c.createdAt;
      const monthIdx = dateVal ? new Date(dateVal).getMonth() : 0;
      if (!isNaN(monthIdx)) {
        const monthName = monthNames[monthIdx];
        if (monthlyMap[monthName]) {
          monthlyMap[monthName].collectedKg += c.weightKg;
        }
      }
    });

    recyclingLogs.forEach((r) => {
      const dateVal = r.processedDate;
      const monthIdx = dateVal ? new Date(dateVal).getMonth() : 0;
      if (!isNaN(monthIdx)) {
        const monthName = monthNames[monthIdx];
        if (monthlyMap[monthName]) {
          monthlyMap[monthName].recycledKg += r.processedWeightKg;
        }
      }
    });

    // Build monthly trend array deterministically from database calculations
    const collectionTrends = monthNames.slice(0, 7).map((m) => ({
      month: m,
      collected: parseFloat((monthlyMap[m].collectedKg / 1000).toFixed(1)),
      recycled: parseFloat((monthlyMap[m].recycledKg / 1000).toFixed(1))
    }));

    const materialMixMap: Record<string, number> = {};
    products.forEach((p) => {
      const mat = p.packagingMaterial || 'PET';
      const weightKg = (p.plasticWeightGrams * p.unitsSoldAnnual) / 1000;
      materialMixMap[mat] = (materialMixMap[mat] || 0) + weightKg;
    });

    const totalMixWeight = Object.values(materialMixMap).reduce((a, b) => a + b, 0);
    const materialMix = Object.keys(materialMixMap).map((key) => ({
      name: key,
      value: totalMixWeight > 0 ? parseFloat(((materialMixMap[key] / totalMixWeight) * 100).toFixed(1)) : 0
    }));

    return NextResponse.json({
      productsCount,
      collectionsCount,
      recyclingCount,
      targetTons,
      totalPlasticIntroducedTons,
      wasteCollectedTons,
      wasteRecycledTons,
      compliancePercent,
      recoveryYieldPercent,
      co2AvoidedTons,
      collectionTrends,
      materialMix,
      recentAuditLogs,
      governanceRecords
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch dashboard metrics', details: error.message }, { status: 500 });
  }
}
