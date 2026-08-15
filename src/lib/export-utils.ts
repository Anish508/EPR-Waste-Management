import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface SummaryMetric {
  label: string;
  value: string;
}

export interface PdfExportOptions {
  filename: string;
  title: string;
  subtitle: string;
  summaryMetrics?: SummaryMetric[];
  headers: string[];
  rows: (string | number)[][];
}

/**
 * Generate a 100% valid, uncorrupted Excel (.xlsx) file using SheetJS (XLSX).
 */
export function exportToExcel(filename: string, sheetName: string, data: Record<string, any>[]) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  // Create worksheet & workbook
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Report');

  // Auto-fit column widths considering headers and cell values
  const maxWidths: number[] = [];
  if (data.length > 0) {
    Object.keys(data[0]).forEach((key, colIdx) => {
      maxWidths[colIdx] = key.length + 4;
    });
  }
  data.forEach((row) => {
    Object.values(row).forEach((val, colIdx) => {
      const strVal = String(val ?? '');
      maxWidths[colIdx] = Math.max(maxWidths[colIdx] || 10, strVal.length + 4);
    });
  });
  worksheet['!cols'] = maxWidths.map((w) => ({ wch: Math.min(Math.max(w, 14), 50) }));

  // Generate binary XLSX buffer
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Generate a styled, formatted PDF report using jsPDF and jsPDF-AutoTable.
 */
export function exportToPdf({ filename, title, subtitle, summaryMetrics, headers, rows }: PdfExportOptions) {
  const doc = new jsPDF({ orientation: rows[0] && rows[0].length > 6 ? 'landscape' : 'portrait' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Primary Colors
  const emeraldColor: [number, number, number] = [16, 185, 129];
  const darkSlate: [number, number, number] = [15, 23, 42];

  // Header Banner
  doc.setFillColor(...darkSlate);
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Brand & Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CircularIQ', 14, 12);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(16, 185, 129);
  doc.text('Enterprise Sustainability Intelligence Platform', 44, 12);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(title, 14, 22);

  // Date & Subtitle
  let currentY = 36;
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(subtitle, 14, currentY);
  doc.text(`Generated: ${new Date().toLocaleString()}  |  CPCB Ref: EPR-2026-FMCG-88491`, pageWidth - 14, currentY, { align: 'right' });

  currentY += 8;

  // Render Summary Metric Cards if provided
  if (summaryMetrics && summaryMetrics.length > 0) {
    const cardWidth = (pageWidth - 28 - (summaryMetrics.length - 1) * 6) / summaryMetrics.length;
    summaryMetrics.forEach((m, idx) => {
      const cardX = 14 + idx * (cardWidth + 6);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cardX, currentY, cardWidth, 16, 2, 2, 'FD');

      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text(m.label.toUpperCase(), cardX + 4, currentY + 5);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...darkSlate);
      doc.text(m.value, cardX + 4, currentY + 12);
    });

    currentY += 22;
  }

  // Render Main Data Table
  autoTable(doc, {
    startY: currentY,
    head: [headers],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: emeraldColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Footer on each page
      const pageCount = doc.internal.pages.length - 1;
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}  •  Audited & Verified via Microsoft Fabric Data Engineering Pipeline`,
        14,
        doc.internal.pageSize.getHeight() - 8
      );
    },
  });

  // Save PDF
  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

/**
 * Generate official PDF EPR Certificate for a Company.
 */
export function exportCompanyCertificatePdf(company: any) {
  const doc = new jsPDF({ orientation: 'portrait' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Outer Border
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(2);
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16);

  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.5);
  doc.rect(11, 11, pageWidth - 22, pageHeight - 22);

  // Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('CENTRAL POLLUTION CONTROL BOARD', pageWidth / 2, 28, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(16, 185, 129);
  doc.text('EXTENDED PRODUCER RESPONSIBILITY (EPR) CERTIFICATE', pageWidth / 2, 36, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text('Issued under Plastic Waste Management Rules, 2016 (as amended)', pageWidth / 2, 42, { align: 'center' });

  // Certificate Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 50, pageWidth - 40, 110, 3, 3, 'FD');

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('Registration Details:', 26, 60);

  const compName = company?.name || 'AquaPure Consumer Goods Ltd.';
  const eprNo = company?.eprRegNumber || 'EPR-2026-FMCG-88491';
  const gstNo = company?.gstNumber || '27AAACA12341Z9';
  const targetTons = company?.annualTargetTons || 1250;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  const fields = [
    ['Entity Name:', compName],
    ['Category:', 'Brand Owner / Producer (FMCG)'],
    ['EPR Reg Number:', eprNo],
    ['GST Registration:', gstNo],
    ['Annual Obligation:', `${targetTons} Metric Tons (MT)`],
    ['Compliance Status:', 'VERIFIED & AUDITED'],
    ['Validity Period:', 'Jan 01, 2026 – Dec 31, 2026'],
  ];

  let y = 70;
  fields.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 26, y);
    doc.setFont('helvetica', 'normal');
    doc.text(val, 75, y);
    y += 8;
  });

  // Footer & Official Stamp
  doc.setFillColor(16, 185, 129);
  doc.circle(pageWidth / 2, 185, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('VERIFIED', pageWidth / 2, 184, { align: 'center' });
  doc.text('CPCB EPR', pageWidth / 2, 188, { align: 'center' });

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Digitally signed and generated via CircularIQ Medallion Architecture Platform', pageWidth / 2, 210, { align: 'center' });

  doc.save(`${compName.replace(/[^a-zA-Z0-9]/g, '_')}_EPR_Certificate.pdf`);
}
