import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QuoteRecord, SaleRecord } from '../types/inventory';
import { formatBs, formatDateShort, formatDateTime } from './format';

export function downloadQuotePdf(quote: QuoteRecord): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Top TIGRE Royal Blue Header Band
  doc.setFillColor(0, 74, 153);
  doc.rect(0, 0, 210, 32, 'F');

  // Orange accent bar
  doc.setFillColor(234, 88, 12);
  doc.rect(0, 32, 210, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('TIGRE BOLIVIA · DISTRIBUCIÓN', 14, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Tubos, Cañerías PVC, PPR, Alcantarillado y Conexiones · Precios en Bolivianos (Bs)', 14, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`PROFORMA ${quote.numero}`, 196, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Fecha: ${formatDateShort(quote.fecha)}`, 196, 21, { align: 'right' });
  doc.text(`Validez: ${quote.validezDias} días`, 196, 26, { align: 'right' });

  // Client & Project Box
  doc.setTextColor(15, 23, 42);
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 40, 182, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CLIENTE / RAZÓN SOCIAL:', 18, 47);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.clienteNombre, 64, 47);

  doc.setFont('helvetica', 'bold');
  doc.text('NIT / CI:', 18, 53);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.clienteNit || 'S/N', 64, 53);

  doc.setFont('helvetica', 'bold');
  doc.text('OBRA / REFERENCIA:', 18, 59);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.obraReferencia || 'Provisión general de tuberías', 64, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('ASESOR:', 135, 53);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.vendedor, 152, 53);

  // Table
  const tableRows = quote.items.map((item, idx) => [
    String(idx + 1),
    item.sku,
    `${item.nombre}\n${item.diametroNominal} · ${item.presionClase}`,
    `${item.cantidad} ${item.unitMode === 'barra' ? 'Barra(s)' : item.unitMode === 'metro' ? 'm' : 'Pza(s)'}`,
    formatBs(item.precioUnitarioBs),
    formatBs(item.subtotalBs),
  ]);

  autoTable(doc, {
    startY: 72,
    head: [['#', 'SKU', 'Descripción Técnica TIGRE', 'Cantidad', 'P. Unit (Bs)', 'Subtotal (Bs)']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 26 },
      2: { cellWidth: 74 },
      3: { cellWidth: 24, halign: 'right' },
      4: { cellWidth: 24, halign: 'right' },
      5: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 140;

  // Totals box
  const boxY = finalY + 8;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(126, boxY, 70, 26, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', 130, boxY + 7);
  doc.text(formatBs(quote.subtotalBs), 192, boxY + 7, { align: 'right' });

  doc.text('Descuento:', 130, boxY + 13);
  doc.text(`- ${formatBs(quote.descuentoBs)}`, 192, boxY + 13, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(234, 88, 12);
  doc.text('TOTAL (Bs):', 130, boxY + 21);
  doc.text(formatBs(quote.totalBs), 192, boxY + 21, { align: 'right' });

  // Notes
  if (quote.notas) {
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Observaciones y condiciones de entrega:', 14, boxY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(quote.notas, 14, boxY + 12, { maxWidth: 105 });
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Documento emitido en Bolivianos (Bs) · Precios sujetos a disponibilidad de stock en patio.',
    105,
    284,
    { align: 'center' }
  );

  doc.save(`${quote.numero}.pdf`);
}

export function downloadSaleReceiptPdf(sale: SaleRecord): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setFillColor(234, 88, 12);
  doc.rect(0, 28, 210, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TIGRE BOLIVIA · NOTA DE VENTA', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Comprobante ${sale.numero} · ${formatDateTime(sale.fecha)}`, 14, 21);
  doc.text(`Pago: ${sale.metodoPago}`, 196, 21, { align: 'right' });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9.5);
  doc.text(`Cliente: ${sale.clienteNombre} (NIT/CI: ${sale.clienteNit || 'S/N'})`, 14, 39);
  doc.text(`Vendedor: ${sale.vendedor} · Estado: ${sale.estado}`, 14, 45);

  autoTable(doc, {
    startY: 52,
    head: [['SKU', 'Producto', 'Cant.', 'Unidad', 'P. Unit Bs', 'Subtotal Bs']],
    body: sale.items.map((i) => [
      i.sku,
      `${i.nombre} (${i.diametroNominal})`,
      String(i.cantidad),
      i.unitMode === 'barra' ? 'Barra' : i.unitMode === 'metro' ? 'Metro' : 'Pieza',
      formatBs(i.precioUnitarioBs),
      formatBs(i.subtotalBs),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [0, 74, 153], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 2.8 },
    columnStyles: {
      2: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Total Pagado: ${formatBs(sale.totalBs)}`, 196, finalY + 12, { align: 'right' });

  doc.save(`${sale.numero}.pdf`);
}
