import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const collections = await prisma.collectionRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: { company: true, recyclingLogs: true }
    });
    return NextResponse.json(collections);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch collections' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const company = await prisma.company.findFirst();

    if (!company) {
      return NextResponse.json({ error: 'No company found' }, { status: 400 });
    }

    const requestNumber = `REQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const collection = await prisma.collectionRequest.create({
      data: {
        requestNumber,
        companyId: company.id,
        materialCategory: body.materialCategory,
        weightKg: parseFloat(body.weightKg),
        pickupAddress: body.pickupAddress,
        targetDate: body.targetDate || new Date().toISOString().split('T')[0],
        status: 'PENDING',
        gpsLocation: body.gpsLocation || '19.0760° N, 72.8777° E (Mumbai Hub)',
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_COLLECTION_REQUEST',
        performedBy: 'david.m@aquapure.com',
        role: 'COMPANY_ADMIN',
        details: `Created collection request ${requestNumber} for ${collection.weightKg} kg of ${collection.materialCategory}`,
      }
    });

    return NextResponse.json(collection, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create collection request' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    if (!id || !status) {
      return NextResponse.json({ error: 'Collection ID and status are required' }, { status: 400 });
    }

    const updatedCollection = await prisma.collectionRequest.update({
      where: { id },
      data: { status },
      include: { company: true }
    });

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_COLLECTION_STATUS',
        performedBy: 'rajesh@ecologistics.com',
        role: 'COLLECTION_AGENCY',
        details: `Updated request ${updatedCollection.requestNumber} status to ${status}`,
      }
    });

    return NextResponse.json(updatedCollection);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update collection request' }, { status: 500 });
  }
}

