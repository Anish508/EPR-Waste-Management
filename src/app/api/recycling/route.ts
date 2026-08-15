import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const logs = await prisma.recyclingLog.findMany({
      orderBy: { processedDate: 'desc' },
      include: { collectionRequest: true }
    });
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch recycling logs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const collection = await prisma.collectionRequest.findFirst({
      where: { id: body.collectionRequestId }
    }) || await prisma.collectionRequest.findFirst();

    if (!collection) {
      return NextResponse.json({ error: 'No collection request found' }, { status: 400 });
    }

    const received = parseFloat(body.receivedWeightKg);
    const processed = parseFloat(body.processedWeightKg);
    const recoveryRate = ((processed / received) * 100);
    const certNum = `CERT-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const recyclingLog = await prisma.recyclingLog.create({
      data: {
        collectionRequestId: collection.id,
        recyclerName: body.recyclerName || 'RePoly CleanTech Unit 1',
        receivedWeightKg: received,
        processedWeightKg: processed,
        recoveryRatePercent: parseFloat(recoveryRate.toFixed(2)),
        certificateNumber: certNum,
        certificateUrl: `/certs/${certNum.toLowerCase()}.pdf`,
        status: 'COMPLETED',
      }
    });

    await prisma.collectionRequest.update({
      where: { id: collection.id },
      data: { status: 'VERIFIED' }
    });

    await prisma.auditLog.create({
      data: {
        action: 'UPLOAD_RECYCLING_CERT',
        performedBy: 'elena@repoly.com',
        role: 'RECYCLER',
        details: `Issued ${certNum} verifying ${processed} kg recycled (${recoveryRate.toFixed(1)}% recovery)`,
      }
    });

    return NextResponse.json(recyclingLog, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to process recycling batch' }, { status: 500 });
  }
}
