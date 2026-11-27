import React from 'react';
import { AccountRecord, InvoiceRecord } from '../types/finance';
import { calculateAccountTotals, formatCurrency } from '../data/mockData';

interface InformationScreenProps {
  accounts: AccountRecord[];
  invoices: InvoiceRecord[];
}

export const InformationScreen: React.FC<InformationScreenProps> = ({
  accounts,
  invoices,
}) => {
  const normalizedAccounts = accounts.map((acc) => ({
    ...acc,
    ...calculateAccountTotals(acc.totalDelivered, acc.totalInvoices),
  }));

  const totalReceived = normalizedAccounts.reduce((sum, acc) => sum + acc.totalDelivered, 0);
  const totalInvoicesValue = normalizedAccounts.reduce((sum, acc) => sum + acc.totalInvoices, 0);
  const totalRemaining = normalizedAccounts.reduce((sum, acc) => sum + acc.remaining, 0);
  const totalDebt = normalizedAccounts.reduce((sum, acc) => sum + acc.debt, 0);
  const accountsCount = normalizedAccounts.length;

  const collectionRate =
    totalInvoicesValue > 0 ? Math.min(100, Math.round((totalReceived / totalInvoicesValue) * 100)) : 0;

  const stats = [
    {
      label: 'إجمالي المبالغ المستلمة',
      value: formatCurrency(totalReceived),
      note: `نسبة التحصيل ${collectionRate}%`,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'إجمالي الفواتير',
      value: formatCurrency(totalInvoicesValue),
      note: `${invoices.length} فاتورة مسجلة`,
      accent: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'إجمالي المتبقي',
      value: formatCurrency(totalRemaining),
      note: `إجمالي الدين: ${formatCurrency(totalDebt)}`,
      accent: 'text-orange-600 dark:text-orange-400',
    },
    {
      label: 'عدد الحسابات',
      value: `${accountsCount}`,
      note: `${normalizedAccounts.filter((a) => a.status === 'settled').length} حساب خالص`,
      accent: 'text-slate-900 dark:text-white',
    },
  ];

  const chartBars = normalizedAccounts.slice(0, 5).map((acc) => {
    const maxTotal = Math.max(
      ...normalizedAccounts.map((a) => Math.max(a.totalInvoices, a.totalDelivered)),
      1
    );
    return {
      id: acc.id,
      name: acc.personName.split(' ').slice(0, 2).join(' '),
      receivedPct: Math.round((acc.totalDelivered / maxTotal) * 100),
      remainingPct: Math.round(((acc.debt > 0 ? acc.debt : acc.remaining) / maxTotal) * 100),
      received: acc.totalDelivered,
      remaining: acc.remaining,
      debt: acc.debt,
    };
  });

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          المعلومات والإحصائيات
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          ملخص الأداء المالي وتوزيع المبالغ المستلمة والمتبقية
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-5 space-y-2"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </div>
            <div className={`text-2xl font-bold tabular-nums ${stat.accent}`}>
              {stat.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {stat.note}
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                توزيع المبالغ حسب الحسابات
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                مقارنة المبالغ المستلمة مقابل المتبقي (عرض بياني مبسط)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
                المستلم
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-[#2B4375] inline-block" />
                المتبقي / الدين
              </span>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {chartBars.map((bar) => (
              <div key={bar.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[55%]">
                    {bar.name}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatCurrency(bar.received)} /{' '}
                    {bar.debt > 0
                      ? `دين ${formatCurrency(bar.debt)}`
                      : `متبقي ${formatCurrency(bar.remaining)}`}
                  </span>
                </div>
                <div className="h-3.5 w-full bg-slate-100 dark:bg-[#172647] rounded-lg overflow-hidden flex">
                  <div
                    className="h-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${bar.receivedPct}%` }}
                  />
                  <div
                    className="h-full bg-orange-400/50 dark:bg-amber-300/30 transition-all duration-300"
                    style={{ width: `${bar.remainingPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              نسبة التحصيل الكلية
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              توزيع إجمالي السيولة المستلمة مقابل الديون
            </p>
          </div>

          <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                strokeWidth="14"
                className="stroke-slate-100 dark:stroke-[#1A2B50]"
              />
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${(collectionRate / 100) * 301.6} 301.6`}
                className="stroke-amber-500 transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {collectionRate}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">محصّل</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-[#1E3158] space-y-1.5 text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">إجمالي الفواتير</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(totalInvoicesValue)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">إجمالي الدين</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400">
                {formatCurrency(totalDebt)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
