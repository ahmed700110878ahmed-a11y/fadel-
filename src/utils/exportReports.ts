import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { AccountRecord, InvoiceRecord } from '../types/finance';
import { calculateAccountTotals, formatCurrency } from '../data/mockData';

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function getNormalizedAccounts(accounts: AccountRecord[]) {
  return accounts.map((acc) => ({
    ...acc,
    ...calculateAccountTotals(acc.totalDelivered, acc.totalInvoices),
  }));
}

function getInvoiceStatusLabel(status: InvoiceRecord['status']): string {
  if (status === 'paid') return 'مدفوعة';
  if (status === 'partial') return 'مدفوعة جزئياً';
  return 'قيد التحصيل';
}

export function exportToExcel(
  accounts: AccountRecord[],
  invoices: InvoiceRecord[]
): string {
  const normalizedAccounts = getNormalizedAccounts(accounts);
  const totalDelivered = normalizedAccounts.reduce((s, a) => s + a.totalDelivered, 0);
  const totalInvoices = normalizedAccounts.reduce((s, a) => s + a.totalInvoices, 0);
  const totalRemaining = normalizedAccounts.reduce((s, a) => s + a.remaining, 0);
  const totalDebt = normalizedAccounts.reduce((s, a) => s + a.debt, 0);
  const totalInvoicesListAmount = invoices.reduce((s, inv) => s + inv.amount, 0);
  const settledCount = normalizedAccounts.filter((a) => a.status === 'settled').length;
  const dateStr = getTodayDateString();

  const workbook = XLSX.utils.book_new();

  // 1. General Summary Sheet
  const summaryRows = [
    ['تقرير نظام إدارة الحسابات والمبيعات', ''],
    ['تاريخ التصدير', dateStr],
    ['العملة', 'الريال السعودي (ر.س)'],
    ['', ''],
    ['البند', 'القيمة'],
    ['إجمالي المبالغ المسلمة (ر.س)', totalDelivered],
    ['إجمالي الفواتير في الحسابات (ر.س)', totalInvoices],
    ['إجمالي المتبقي للعملاء (ر.س)', totalRemaining],
    ['إجمالي الدين المستحق (ر.س)', totalDebt],
    ['عدد الحسابات الكلي', normalizedAccounts.length],
    ['عدد الحسابات الخالصة', settledCount],
    ['عدد الفواتير المسجلة', invoices.length],
    ['مجموع مبالغ قائمة الفواتير (ر.س)', totalInvoicesListAmount],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 36 }, { wch: 24 }];
  summarySheet['!views'] = [{ rightToLeft: true }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'الملخص العام');

  // 2. Accounts Sheet
  const accountHeader = [
    'اسم الشخص / الجهة',
    'رقم الجوال',
    'إجمالي المبالغ المسلمة (ر.س)',
    'إجمالي الفواتير (ر.س)',
    'المتبقي (ر.س)',
    'الدين (ر.س)',
    'الحالة',
    'آخر تحديث',
  ];

  const accountRows = normalizedAccounts.map((acc) => [
    acc.personName,
    acc.phone ?? '-',
    acc.totalDelivered,
    acc.totalInvoices,
    acc.remaining,
    acc.debt,
    acc.status === 'settled' ? 'خالص' : 'متبقي',
    acc.lastUpdated,
  ]);

  accountRows.push([
    'الإجمالي العام',
    '',
    totalDelivered,
    totalInvoices,
    totalRemaining,
    totalDebt,
    `${normalizedAccounts.length} حساب`,
    dateStr,
  ]);

  const accountsSheet = XLSX.utils.aoa_to_sheet([accountHeader, ...accountRows]);
  accountsSheet['!cols'] = [
    { wch: 30 },
    { wch: 16 },
    { wch: 24 },
    { wch: 22 },
    { wch: 18 },
    { wch: 18 },
    { wch: 14 },
    { wch: 18 },
  ];
  accountsSheet['!views'] = [{ rightToLeft: true }];
  XLSX.utils.book_append_sheet(workbook, accountsSheet, 'الحسابات');

  // 3. Invoices Sheet
  const invoiceHeader = [
    'رقم الفاتورة',
    'اسم العميل',
    'المبلغ (ر.س)',
    'التاريخ',
    'البيان والملاحظات',
    'الحالة',
    'المستند المرفق',
  ];

  const invoiceRows = invoices.map((inv) => [
    inv.invoiceNumber,
    inv.personName,
    inv.amount,
    inv.date,
    inv.notes,
    getInvoiceStatusLabel(inv.status),
    inv.hasDocument ? inv.documentLabel ?? 'نعم' : 'لا يوجد',
  ]);

  invoiceRows.push([
    'الإجمالي',
    `${invoices.length} فاتورة`,
    totalInvoicesListAmount,
    dateStr,
    '',
    '',
    '',
  ]);

  const invoicesSheet = XLSX.utils.aoa_to_sheet([invoiceHeader, ...invoiceRows]);
  invoicesSheet['!cols'] = [
    { wch: 18 },
    { wch: 28 },
    { wch: 18 },
    { wch: 14 },
    { wch: 34 },
    { wch: 16 },
    { wch: 22 },
  ];
  invoicesSheet['!views'] = [{ rightToLeft: true }];
  XLSX.utils.book_append_sheet(workbook, invoicesSheet, 'الفواتير');

  const filename = `تقرير_الحسابات_والمبيعات_${dateStr}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return filename;
}

// Canvas-based Arabic RTL multi-page PDF generator
export async function exportToPdf(
  accounts: AccountRecord[],
  invoices: InvoiceRecord[]
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system fonts if font loading fails offline
    }
  }

  const normalizedAccounts = getNormalizedAccounts(accounts);
  const totalDelivered = normalizedAccounts.reduce((s, a) => s + a.totalDelivered, 0);
  const totalInvoices = normalizedAccounts.reduce((s, a) => s + a.totalInvoices, 0);
  const totalRemaining = normalizedAccounts.reduce((s, a) => s + a.remaining, 0);
  const totalDebt = normalizedAccounts.reduce((s, a) => s + a.debt, 0);
  const totalInvoicesListAmount = invoices.reduce((s, inv) => s + inv.amount, 0);
  const dateStr = getTodayDateString();

  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN = 60;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const BOTTOM_LIMIT = PAGE_H - 84;
  const FONT_FAMILY = "'Cairo', 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif";

  const pages: HTMLCanvasElement[] = [];

  const createPage = (pageNum: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; y: number } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر تهيئة أداة رسم ملف PDF');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.direction = 'rtl';
    ctx.textBaseline = 'middle';

    // Footer on every page
    ctx.fillStyle = '#64748B';
    ctx.font = `500 18px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillText(`نظام إدارة الحسابات والمبيعات · العملة: الريال السعودي (ر.س)`, PAGE_W - MARGIN, PAGE_H - 40);
    ctx.textAlign = 'left';
    ctx.fillText(`صفحة ${pageNum} · ${dateStr}`, MARGIN, PAGE_H - 40);

    // Top subtle accent line
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 0, PAGE_W, 8);

    pages.push(canvas);
    return { canvas, ctx, y: MARGIN };
  };

  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill?: string,
    stroke?: string
  ) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  };

  const truncateText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
  ): string => {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let trimmed = text;
    while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    return `${trimmed}…`;
  };

  let pageIndex = 1;
  let page = createPage(pageIndex);
  let { ctx, y } = page;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > BOTTOM_LIMIT) {
      pageIndex += 1;
      page = createPage(pageIndex);
      ctx = page.ctx;
      y = page.y;
    }
  };

  // Report Header Banner
  drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 128, 22, '#081022');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(PAGE_W - MARGIN - 12, y + 22, 5, 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 34px ${FONT_FAMILY}`;
  ctx.fillText('التقرير المالي للحسابات والمبيعات', PAGE_W - MARGIN - 34, y + 48);

  ctx.fillStyle = '#FBBF24';
  ctx.font = `500 20px ${FONT_FAMILY}`;
  ctx.fillText('ملخص الأرصدة، الديون، والفواتير المسجلة (بالريال السعودي)', PAGE_W - MARGIN - 34, y + 88);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 19px ${FONT_FAMILY}`;
  ctx.fillText(`تاريخ الإصدار: ${dateStr}`, MARGIN + 26, y + 48);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 18px ${FONT_FAMILY}`;
  ctx.fillText(`${normalizedAccounts.length} حساب · ${invoices.length} فاتورة`, MARGIN + 26, y + 88);

  y += 156;

  // 4 Summary Cards
  const cardGap = 18;
  const cardW = (CONTENT_W - cardGap * 3) / 4;
  const cardH = 112;
  const summaryCards = [
    { label: 'إجمالي المبالغ المسلمة', value: formatCurrency(totalDelivered), color: '#059669' },
    { label: 'إجمالي الفواتير', value: formatCurrency(totalInvoices), color: '#D97706' },
    { label: 'إجمالي المتبقي', value: formatCurrency(totalRemaining), color: '#0F172A' },
    { label: 'إجمالي الدين', value: formatCurrency(totalDebt), color: '#EA580C' },
  ];

  summaryCards.forEach((card, idx) => {
    const cardX = PAGE_W - MARGIN - cardW * (idx + 1) - cardGap * idx;
    drawRoundedRect(ctx, cardX, y, cardW, cardH, 16, '#F8FAFC', '#E2E8F0');
    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = `600 18px ${FONT_FAMILY}`;
    ctx.fillText(card.label, cardX + cardW - 18, y + 34);

    ctx.fillStyle = card.color;
    ctx.font = `700 24px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, card.value, cardW - 32), cardX + cardW - 18, y + 76);
  });

  y += cardH + 34;

  // Section 1: Accounts Table
  const drawAccountsHeader = () => {
    ensureSpace(100);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 26px ${FONT_FAMILY}`;
    ctx.fillText('كشف الحسابات والأرصدة', PAGE_W - MARGIN, y + 18);
    y += 46;

    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 48, 10, '#0F1B35');
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 18px ${FONT_FAMILY}`;
    const cols = [
      { label: 'اسم الشخص / الجهة', x: PAGE_W - MARGIN - 16, align: 'right' as const },
      { label: 'المسلم', x: PAGE_W - MARGIN - 360, align: 'right' as const },
      { label: 'الفواتير', x: PAGE_W - MARGIN - 540, align: 'right' as const },
      { label: 'المتبقي', x: PAGE_W - MARGIN - 720, align: 'right' as const },
      { label: 'الدين', x: PAGE_W - MARGIN - 890, align: 'right' as const },
      { label: 'الحالة', x: MARGIN + 22, align: 'left' as const },
    ];
    cols.forEach((c) => {
      ctx.textAlign = c.align;
      ctx.fillText(c.label, c.x, y + 24);
    });
    y += 52;
  };

  drawAccountsHeader();

  normalizedAccounts.forEach((acc, index) => {
    if (y + 50 > BOTTOM_LIMIT) {
      pageIndex += 1;
      page = createPage(pageIndex);
      ctx = page.ctx;
      y = page.y;
      drawAccountsHeader();
    }

    const rowBg = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 46, 6, rowBg, '#E2E8F0');

    ctx.font = `600 18px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(truncateText(ctx, acc.personName, 320), PAGE_W - MARGIN - 16, y + 23);

    ctx.font = `600 17px ${FONT_FAMILY}`;
    ctx.fillStyle = '#059669';
    ctx.fillText(formatCurrency(acc.totalDelivered), PAGE_W - MARGIN - 360, y + 23);

    ctx.fillStyle = '#334155';
    ctx.fillText(formatCurrency(acc.totalInvoices), PAGE_W - MARGIN - 540, y + 23);

    ctx.fillStyle = '#D97706';
    ctx.fillText(formatCurrency(acc.remaining), PAGE_W - MARGIN - 720, y + 23);

    ctx.fillStyle = acc.debt > 0 ? '#EA580C' : '#475569';
    ctx.fillText(formatCurrency(acc.debt), PAGE_W - MARGIN - 890, y + 23);

    ctx.textAlign = 'left';
    ctx.fillStyle = acc.status === 'settled' ? '#059669' : '#D97706';
    ctx.font = `700 17px ${FONT_FAMILY}`;
    ctx.fillText(acc.status === 'settled' ? 'خالص' : 'متبقي', MARGIN + 22, y + 23);

    y += 48;
  });

  // Accounts Totals Row
  ensureSpace(54);
  drawRoundedRect(ctx, MARGIN, y + 4, CONTENT_W, 48, 10, '#FEF3C7', '#F59E0B');
  ctx.font = `700 18px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#081022';
  ctx.fillText('الإجمالي العام', PAGE_W - MARGIN - 16, y + 28);
  ctx.fillText(formatCurrency(totalDelivered), PAGE_W - MARGIN - 360, y + 28);
  ctx.fillText(formatCurrency(totalInvoices), PAGE_W - MARGIN - 540, y + 28);
  ctx.fillText(formatCurrency(totalRemaining), PAGE_W - MARGIN - 720, y + 28);
  ctx.fillText(formatCurrency(totalDebt), PAGE_W - MARGIN - 890, y + 28);
  ctx.textAlign = 'left';
  ctx.fillText(`${normalizedAccounts.length} حساب`, MARGIN + 22, y + 28);
  y += 80;

  // Section 2: Invoices Table
  const drawInvoicesHeader = () => {
    ensureSpace(100);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 26px ${FONT_FAMILY}`;
    ctx.fillText('سجل الفواتير المسجلة', PAGE_W - MARGIN, y + 18);
    y += 46;

    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 48, 10, '#0F1B35');
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 18px ${FONT_FAMILY}`;
    const cols = [
      { label: 'رقم الفاتورة', x: PAGE_W - MARGIN - 16, align: 'right' as const },
      { label: 'اسم العميل', x: PAGE_W - MARGIN - 190, align: 'right' as const },
      { label: 'البيان', x: PAGE_W - MARGIN - 490, align: 'right' as const },
      { label: 'التاريخ', x: PAGE_W - MARGIN - 790, align: 'right' as const },
      { label: 'المبلغ', x: MARGIN + 22, align: 'left' as const },
    ];
    cols.forEach((c) => {
      ctx.textAlign = c.align;
      ctx.fillText(c.label, c.x, y + 24);
    });
    y += 52;
  };

  drawInvoicesHeader();

  invoices.forEach((inv, index) => {
    if (y + 50 > BOTTOM_LIMIT) {
      pageIndex += 1;
      page = createPage(pageIndex);
      ctx = page.ctx;
      y = page.y;
      drawInvoicesHeader();
    }

    const rowBg = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 46, 6, rowBg, '#E2E8F0');

    ctx.textAlign = 'right';
    ctx.font = `700 16px ${FONT_FAMILY}`;
    ctx.fillStyle = '#B45309';
    ctx.fillText(inv.invoiceNumber, PAGE_W - MARGIN - 16, y + 23);

    ctx.font = `600 18px ${FONT_FAMILY}`;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(truncateText(ctx, inv.personName, 270), PAGE_W - MARGIN - 190, y + 23);

    ctx.font = `500 16px ${FONT_FAMILY}`;
    ctx.fillStyle = '#475569';
    ctx.fillText(truncateText(ctx, inv.notes, 275), PAGE_W - MARGIN - 490, y + 23);

    ctx.fillStyle = '#64748B';
    ctx.fillText(inv.date, PAGE_W - MARGIN - 790, y + 23);

    ctx.textAlign = 'left';
    ctx.font = `700 18px ${FONT_FAMILY}`;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(formatCurrency(inv.amount), MARGIN + 22, y + 23);

    y += 48;
  });

  // Invoices Total Row
  ensureSpace(54);
  drawRoundedRect(ctx, MARGIN, y + 4, CONTENT_W, 48, 10, '#FEF3C7', '#F59E0B');
  ctx.font = `700 18px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#081022';
  ctx.fillText(`إجمالي الفواتير (${invoices.length} فاتورة)`, PAGE_W - MARGIN - 16, y + 28);
  ctx.textAlign = 'left';
  ctx.fillText(formatCurrency(totalInvoicesListAmount), MARGIN + 22, y + 28);

  // Assemble PDF pages
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) {
      pdf.addPage();
    }
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
  });

  const filename = `تقرير_الحسابات_والمبيعات_${dateStr}.pdf`;
  pdf.save(filename);
  return filename;
}
