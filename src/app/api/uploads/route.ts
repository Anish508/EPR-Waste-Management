import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { category, rows, fileName } = body;

    if (!category || !Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Valid category and array of rows required' }, { status: 400 });
    }

    const company = await prisma.company.findFirst();
    if (!company) {
      return NextResponse.json({ error: 'No company found in MySQL' }, { status: 400 });
    }

    let insertedCount = 0;
    let categoryName = '';

    if (category === 'PRODUCTS') {
      categoryName = 'Products & SKUs';
      for (const row of rows) {
        if (!row.name || !row.sku) continue;
        await prisma.product.upsert({
          where: { sku: String(row.sku) },
          update: {
            name: String(row.name),
            packagingMaterial: String(row.packagingMaterial || 'PET'),
            plasticWeightGrams: parseFloat(row.plasticWeightGrams || 20),
            unitsSoldAnnual: parseInt(row.unitsSoldAnnual || 100000),
          },
          create: {
            name: String(row.name),
            sku: String(row.sku),
            companyId: company.id,
            packagingMaterial: String(row.packagingMaterial || 'PET'),
            plasticWeightGrams: parseFloat(row.plasticWeightGrams || 20),
            unitsSoldAnnual: parseInt(row.unitsSoldAnnual || 100000),
          }
        });
        insertedCount++;
      }
    } else if (category === 'COLLECTIONS') {
      categoryName = 'Waste Collection Manifests';
      for (const row of rows) {
        const reqNum = row.requestNumber || `REQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        await prisma.collectionRequest.create({
          data: {
            requestNumber: reqNum,
            companyId: company.id,
            materialCategory: String(row.materialCategory || 'PET Bottles & Rigid Containers'),
            weightKg: parseFloat(row.weightKg || 1000),
            pickupAddress: String(row.pickupAddress || 'Default Industrial Hub'),
            targetDate: String(row.targetDate || new Date().toISOString().split('T')[0]),
            gpsLocation: String(row.gpsLocation || '19.0760° N, 72.8777° E'),
            status: 'PENDING',
          }
        });
        insertedCount++;
      }
    } else if (category === 'RECYCLING') {
      categoryName = 'Recycling Logs';
      for (const row of rows) {
        let colReq = null;
        if (row.collectionRequestNumber) {
          colReq = await prisma.collectionRequest.findFirst({
            where: { requestNumber: String(row.collectionRequestNumber) }
          });
        }
        if (!colReq) {
          colReq = await prisma.collectionRequest.findFirst();
        }
        if (!colReq) continue;

        const rec = parseFloat(row.receivedWeightKg || 1000);
        const proc = parseFloat(row.processedWeightKg || 900);
        const rate = (proc / rec) * 100;
        const certNum = `CERT-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

        await prisma.recyclingLog.create({
          data: {
            collectionRequestId: colReq.id,
            recyclerName: String(row.recyclerName || 'RePoly CleanTech Unit 1'),
            receivedWeightKg: rec,
            processedWeightKg: proc,
            recoveryRatePercent: parseFloat(rate.toFixed(2)),
            certificateNumber: certNum,
            status: 'COMPLETED',
          }
        });

        await prisma.collectionRequest.update({
          where: { id: colReq.id },
          data: { status: 'VERIFIED' }
        });
        insertedCount++;
      }
    } else if (category === 'MATERIALS') {
      categoryName = 'Materials Master Data';
      for (const row of rows) {
        if (!row.name || !row.code) continue;
        await prisma.material.upsert({
          where: { code: String(row.code) },
          update: {
            name: String(row.name),
            category: String(row.category || 'Rigid Plastic'),
            emissionFactor: parseFloat(row.emissionFactor || 1.5),
            recyclingFactor: parseFloat(row.recyclingFactor || 80.0),
            description: row.description ? String(row.description) : null,
          },
          create: {
            name: String(row.name),
            code: String(row.code),
            category: String(row.category || 'Rigid Plastic'),
            emissionFactor: parseFloat(row.emissionFactor || 1.5),
            recyclingFactor: parseFloat(row.recyclingFactor || 80.0),
            description: row.description ? String(row.description) : null,
          }
        });
        insertedCount++;
      }
    } else if (category === 'BUSINESS_UNITS') {
      categoryName = 'Business Units & Facilities';
      for (const row of rows) {
        if (!row.name) continue;
        await prisma.businessUnit.create({
          data: {
            name: String(row.name),
            type: String(row.type || 'Plant'),
            location: String(row.location || 'India'),
            companyId: company.id,
          }
        });
        insertedCount++;
      }
    } else if (category === 'EPR_TARGETS') {
      categoryName = 'EPR Compliance Targets';
      for (const row of rows) {
        const year = parseInt(row.year || 2026);
        const target = parseFloat(row.targetMetricTons || 100);
        const collected = parseFloat(row.collectedTons || 0);
        const recycled = parseFloat(row.recycledTons || 0);
        const compliance = parseFloat(row.compliancePercent || ((recycled / (target || 1)) * 100).toFixed(1));

        await prisma.eprTarget.create({
          data: {
            companyId: company.id,
            year: year,
            targetMetricTons: target,
            collectedTons: collected,
            recycledTons: recycled,
            compliancePercent: compliance,
          }
        });
        insertedCount++;
      }
    } else if (category === 'COMPANIES') {
      categoryName = 'Companies & Brand Owners';
      const defaultOrg = await prisma.organization.findFirst();
      if (!defaultOrg) {
        return NextResponse.json({ error: 'No default organization found in database' }, { status: 400 });
      }

      for (const row of rows) {
        if (!row.name || !row.eprRegNumber) continue;
        await prisma.company.upsert({
          where: { eprRegNumber: String(row.eprRegNumber) },
          update: {
            name: String(row.name),
            gstNumber: String(row.gstNumber || '27AAAC1000A1Z1'),
            annualTargetTons: parseFloat(row.annualTargetTons || 100.0),
            status: String(row.status || 'ACTIVE'),
          },
          create: {
            name: String(row.name),
            eprRegNumber: String(row.eprRegNumber),
            gstNumber: String(row.gstNumber || '27AAAC1000A1Z1'),
            organizationId: defaultOrg.id,
            annualTargetTons: parseFloat(row.annualTargetTons || 100.0),
            status: String(row.status || 'ACTIVE'),
          }
        });
        insertedCount++;
      }
    }

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        action: 'CSV_BULK_UPLOAD',
        performedBy: 'admin@circulariq.io',
        role: 'SUPER_ADMIN',
        details: `Successfully uploaded ${fileName || 'CSV file'} into Hostinger MySQL (${insertedCount} ${categoryName} records created/updated)`,
      }
    });

    return NextResponse.json({
      success: true,
      message: `Successfully stored ${insertedCount} ${categoryName} records in Hostinger MySQL DB`,
      insertedCount
    }, { status: 201 });
  } catch (error: any) {
    console.error('CSV upload error:', error);
    return NextResponse.json({ error: 'Failed to process CSV import', details: error.message }, { status: 500 });
  }
}
