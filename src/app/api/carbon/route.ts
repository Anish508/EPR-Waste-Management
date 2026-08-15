import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const recyclingLogs = await prisma.recyclingLog.findMany({
      include: {
        collectionRequest: true,
      },
    });

    const materials = await prisma.material.findMany();

    const factorMap: Record<string, number> = {};
    materials.forEach((mat) => {
      factorMap[mat.code] = mat.emissionFactor;
    });

    const defaultFactors: Record<string, number> = {
      PET: 1.45,
      HDPE: 1.62,
      LDPE: 1.38,
      PP: 1.55,
      PVC: 1.80,
      PS: 2.10,
    };

    let totalRecycledKg = 0;
    let totalCo2AvoidedKg = 0;

    const breakdownMap: Record<string, { weightKg: number; co2SavedKg: number }> = {};

    recyclingLogs.forEach((log) => {
      const category = log.collectionRequest?.materialCategory || 'PET';
      const processedKg = log.processedWeightKg;
      
      let matCode = 'PET';
      if (category.includes('HDPE')) matCode = 'HDPE';
      else if (category.includes('LDPE')) matCode = 'LDPE';
      else if (category.includes('PP')) matCode = 'PP';
      else if (category.includes('PVC')) matCode = 'PVC';
      else if (category.includes('PS')) matCode = 'PS';

      const factor = factorMap[matCode] || defaultFactors[matCode] || 1.45;
      const co2Saved = processedKg * factor;

      totalRecycledKg += processedKg;
      totalCo2AvoidedKg += co2Saved;

      if (!breakdownMap[matCode]) {
        breakdownMap[matCode] = { weightKg: 0, co2SavedKg: 0 };
      }
      breakdownMap[matCode].weightKg += processedKg;
      breakdownMap[matCode].co2SavedKg += co2Saved;
    });

    const totalCo2AvoidedMT = totalCo2AvoidedKg / 1000;
    const estimatedCredits = Math.floor(totalCo2AvoidedMT);

    const materialBreakdown = Object.keys(breakdownMap).map((code) => ({
      materialCode: code,
      weightRecycledKg: parseFloat(breakdownMap[code].weightKg.toFixed(2)),
      co2SavedKg: parseFloat(breakdownMap[code].co2SavedKg.toFixed(2)),
    }));

    return NextResponse.json({
      totalRecycledKg: parseFloat(totalRecycledKg.toFixed(2)),
      totalCo2AvoidedKg: parseFloat(totalCo2AvoidedKg.toFixed(2)),
      totalCo2AvoidedMT: parseFloat(totalCo2AvoidedMT.toFixed(2)),
      estimatedCredits,
      treesEquivalent: Math.round(totalCo2AvoidedMT * 45.4),
      materialBreakdown,
    });
  } catch (error: any) {
    console.error('Carbon calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate carbon impact', details: error.message },
      { status: 500 }
    );
  }
}
