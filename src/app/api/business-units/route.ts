import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const businessUnits = await prisma.businessUnit.findMany({
      include: { company: true },
    });
    return NextResponse.json(businessUnits);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch business units', details: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, type, location, companyId } = body;

    if (!name || !type || !location) {
      return NextResponse.json({ error: 'Name, type, and location are required' }, { status: 400 });
    }

    let targetCompanyId = companyId;
    if (!targetCompanyId) {
      const company = await prisma.company.findFirst();
      if (!company) {
        return NextResponse.json({ error: 'No company available in MySQL database' }, { status: 400 });
      }
      targetCompanyId = company.id;
    }

    const businessUnit = await prisma.businessUnit.create({
      data: {
        name,
        type,
        location,
        companyId: targetCompanyId,
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_BUSINESS_UNIT',
        performedBy: 'david.m@aquapure.com',
        role: 'COMPANY_ADMIN',
        details: `Added new Business Unit: ${businessUnit.name} (${businessUnit.type}) at ${businessUnit.location}`,
      }
    });

    return NextResponse.json(businessUnit, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create business unit', details: error.message }, { status: 500 });
  }
}
