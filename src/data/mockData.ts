import { AccountRecord, AccountStatus, ActivityRecord, InvoiceRecord } from '../types/finance';

export function calculateAccountTotals(
  totalDelivered: number,
  totalInvoices: number
): {
  totalDelivered: number;
  totalInvoices: number;
  remaining: number;
  debt: number;
  status: AccountStatus;
} {
  const safeDelivered = Math.max(0, totalDelivered);
  const safeInvoices = Math.max(0, totalInvoices);
  const remaining = Math.max(safeDelivered - safeInvoices, 0);
  const debt = Math.max(safeInvoices - safeDelivered, 0);
  const status: AccountStatus = debt === 0 ? 'settled' : 'remaining';

  return {
    totalDelivered: safeDelivered,
    totalInvoices: safeInvoices,
    remaining,
    debt,
    status,
  };
}

function createMockAccount(
  id: string,
  personName: string,
  totalDelivered: number,
  totalInvoices: number,
  phone: string,
  lastUpdated: string
): AccountRecord {
  const computed = calculateAccountTotals(totalDelivered, totalInvoices);
  return {
    id,
    personName,
    ...computed,
    phone,
    lastUpdated,
  };
}

export const INITIAL_ACCOUNTS: AccountRecord[] = [
  createMockAccount(
    'acc-1',
    'شركة النخبة للتجارة العامة',
    45000,
    45000,
    '0501234567',
    'اليوم · 10:30 ص'
  ),
  createMockAccount(
    'acc-2',
    'مؤسسة الرؤية للمقاولات',
    28500,
    36000,
    '0558765432',
    'أمس · 04:15 م'
  ),
  createMockAccount(
    'acc-3',
    'عبدالله بن خالد السبيعي',
    19200,
    24000,
    '0543322110',
    'منذ يومين'
  ),
  createMockAccount(
    'acc-4',
    'متجر الأفق الإلكتروني',
    35000,
    32000,
    '0569988776',
    'منذ 3 أيام'
  ),
  createMockAccount(
    'acc-5',
    'سعيد محمد القحطاني',
    14000,
    21500,
    '0534455667',
    'منذ 4 أيام'
  ),
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-101',
    invoiceNumber: 'INV-2026-084',
    personName: 'شركة النخبة للتجارة العامة',
    amount: 15000,
    date: '2026-11-27',
    notes: 'توريد أجهزة ومستلزمات مكتبية - الدفعة النهائية',
    hasDocument: true,
    documentLabel: 'مستند موقع #084',
    status: 'paid',
  },
  {
    id: 'inv-102',
    invoiceNumber: 'INV-2026-083',
    personName: 'مؤسسة الرؤية للمقاولات',
    amount: 18500,
    date: '2026-11-26',
    notes: 'تجهيز مواد المشروع - المرحلة الثانية',
    hasDocument: true,
    documentLabel: 'سند استلام #083',
    status: 'partial',
  },
  {
    id: 'inv-103',
    invoiceNumber: 'INV-2026-082',
    personName: 'عبدالله بن خالد السبيعي',
    amount: 9200,
    date: '2026-11-24',
    notes: 'طلبية بضائع الجملة الدورية',
    hasDocument: false,
    status: 'partial',
  },
  {
    id: 'inv-104',
    invoiceNumber: 'INV-2026-081',
    personName: 'متجر الأفق الإلكتروني',
    amount: 12000,
    date: '2026-11-22',
    notes: 'دفعة مبيعات شهر نوفمبر',
    hasDocument: true,
    documentLabel: 'إيصال تحويل #081',
    status: 'paid',
  },
  {
    id: 'inv-105',
    invoiceNumber: 'INV-2026-080',
    personName: 'سعيد محمد القحطاني',
    amount: 11500,
    date: '2026-11-20',
    notes: 'توريد بضائع آجل السداد',
    hasDocument: false,
    status: 'pending',
  },
];

export const INITIAL_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-1',
    title: 'تم إضافة حساب جديد',
    subtitle: 'شركة النخبة للتجارة العامة · رصيد مبدئي 45,000 ر.س',
    timestamp: 'منذ 15 دقيقة',
    type: 'account',
  },
  {
    id: 'act-2',
    title: 'تم إنشاء فاتورة',
    subtitle: 'فاتورة رقم INV-2026-084 بمبلغ 15,000 ر.س مع مستند مرفق',
    timestamp: 'منذ ساعة واحدة',
    type: 'invoice',
  },
  {
    id: 'act-3',
    title: 'تم تحديث دفعة مالية',
    subtitle: 'مؤسسة الرؤية للمقاولات · استلام 11,000 ر.س',
    timestamp: 'أمس · 04:15 م',
    type: 'payment',
  },
  {
    id: 'act-4',
    title: 'تم إنشاء فاتورة',
    subtitle: 'فاتورة رقم INV-2026-082 · عبدالله بن خالد السبيعي',
    timestamp: 'منذ يومين',
    type: 'invoice',
  },
];

export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('en-US')} ر.س`;
}
