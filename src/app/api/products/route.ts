import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { company: true }
    });
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const company = await prisma.company.findFirst();

    if (!company) {
      return NextResponse.json({ error: 'No company found' }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name: body.name,
        sku: body.sku,
        companyId: company.id,
        packagingMaterial: body.material,
        plasticWeightGrams: parseFloat(body.plasticWeightGrams),
        unitsSoldAnnual: parseInt(body.unitsSoldAnnual),
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_PRODUCT_SKU',
        performedBy: 'david.m@aquapure.com',
        role: 'COMPANY_ADMIN',
        details: `Registered SKU ${product.sku} (${product.name}) with ${product.plasticWeightGrams}g ${product.packagingMaterial}`,
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}
