import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const list = req.nextUrl?.searchParams?.get('list');
    const companyId = req.nextUrl?.searchParams?.get('companyId');

    if (list === 'true') {
      const companies = await prisma.company.findMany({
        include: {
          businessUnits: true,
          eprTargets: true,
          organization: true,
        },
        orderBy: { name: 'asc' }
      });
      return NextResponse.json(companies);
    }

    if (companyId) {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        include: {
          businessUnits: true,
          eprTargets: true,
          organization: true,
        }
      });
      if (!company) {
        return NextResponse.json({ error: 'Company not found' }, { status: 404 });
      }
      return NextResponse.json(company);
    }

    const company = await prisma.company.findFirst({
      include: {
        businessUnits: true,
        eprTargets: true,
        organization: true,
      }
    });

    if (!company) {
      return NextResponse.json({ error: 'No company found in MySQL DB' }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch company details', details: error.message }, { status: 500 });
  }
}
