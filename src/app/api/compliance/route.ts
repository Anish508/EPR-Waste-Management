import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await prisma.product.findMany();
    const collections = await prisma.collectionRequest.findMany();
    const recyclingLogs = await prisma.recyclingLog.findMany();
    const eprTargets2026 = await prisma.eprTarget.findMany({ where: { year: 2026 } });
    const targetTons = eprTargets2026.length > 0 
      ? parseFloat(eprTargets2026.reduce((sum, t) => sum + t.targetMetricTons, 0).toFixed(2))
      : 34550.0;

    const totalPlasticIntroducedKg = products.reduce(
      (sum, p) => sum + (p.plasticWeightGrams * p.unitsSoldAnnual) / 1000, 
      0
    );
    const totalPlasticIntroducedTons = totalPlasticIntroducedKg / 1000;

    const wasteCollectedKg = collections.reduce((sum, c) => sum + c.weightKg, 0);
    const wasteCollectedTons = wasteCollectedKg / 1000;

    const wasteRecycledKg = recyclingLogs.reduce((sum, r) => sum + r.processedWeightKg, 0);
    const wasteRecycledTons = wasteRecycledKg / 1000;

    const compliancePercent = targetTons > 0 ? parseFloat(((wasteRecycledTons / targetTons) * 100).toFixed(2)) : 0;
    const recoveryRatePercent = wasteCollectedTons > 0 ? parseFloat(((wasteRecycledTons / wasteCollectedTons) * 100).toFixed(2)) : 0;
    const pendingComplianceTons = Math.max(0, parseFloat((targetTons - wasteRecycledTons).toFixed(2)));

    return NextResponse.json({
      targetTons,
      totalPlasticIntroducedTons: parseFloat(totalPlasticIntroducedTons.toFixed(2)),
      wasteCollectedTons: parseFloat(wasteCollectedTons.toFixed(2)),
      wasteRecycledTons: parseFloat(wasteRecycledTons.toFixed(2)),
      compliancePercent,
      recoveryRatePercent,
      pendingComplianceTons,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to calculate compliance metrics' }, { status: 500 });
  }
}
