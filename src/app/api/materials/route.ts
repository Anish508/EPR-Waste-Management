import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const materials = await prisma.material.findMany();
    return NextResponse.json(materials);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch material master data', details: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, code, category, emissionFactor, recyclingFactor, description } = body;

    if (!name || !code || !category) {
      return NextResponse.json({ error: 'Name, code, and category are required' }, { status: 400 });
    }

    const material = await prisma.material.create({
      data: {
        name,
        code: code.toUpperCase(),
        category: category || 'Rigid Plastic',
        emissionFactor: parseFloat(emissionFactor || 1.5),
        recyclingFactor: parseFloat(recyclingFactor || 85.0),
        description: description || null,
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_MATERIAL_MASTER',
        performedBy: 'admin@circulariq.io',
        role: 'SUPER_ADMIN',
        details: `Created material master standard ${material.code} (${material.name}) with ${material.emissionFactor} kg CO2e factor`,
      }
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create material master standard', details: error.message }, { status: 500 });
  }
}
