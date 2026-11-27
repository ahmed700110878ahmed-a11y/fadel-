import React, { useEffect, useState } from 'react';
import { RefreshCw, UserPlus, FilePlus2, ArrowUpLeft } from 'lucide-react';
import { ActivityRecord } from '../types/finance';

interface HomeScreenProps {
  username: string;
  activities: ActivityRecord[];
  onRefresh: () => void;
  onQuickAddAccount: () => void;
  onQuickCreateInvoice: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  username,
  activities,
  onRefresh,
  onQuickAddAccount,
  onQuickCreateInvoice,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    setNow(new Date());
    onRefresh();
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const formattedDate = new Intl.DateTimeFormat('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums">
            {formattedDate} · {formattedTime}
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            مرحباً، {username}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            نظرة سريعة على العمليات المسجلة والوصول السريع لإدارة الحسابات والفواتير
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefreshClick}
          aria-label="تحديث البيانات"
          className="self-start sm:self-center inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#172647] hover:bg-slate-200 dark:hover:bg-[#1E3158] text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 text-amber-600 dark:text-amber-400 transition-transform duration-300 ${isRefreshing ? 'rotate-180' : ''}`} />
          <span>تحديث</span>
        </button>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          إجراءات سريعة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onQuickAddAccount}
            className="group min-h-[72px] p-4 sm:p-5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#081022] flex items-center justify-between gap-4 transition-colors text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#081022]/10 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base">إضافة حساب</div>
                <div className="text-xs font-medium text-[#081022]/75">
                  تسجيل عميل أو مورد جديد في الدفتر
                </div>
              </div>
            </div>
            <ArrowUpLeft className="w-5 h-5 shrink-0 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={onQuickCreateInvoice}
            className="group min-h-[72px] p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] hover:border-amber-500/60 text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4 transition-colors text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <FilePlus2 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base">إنشاء فاتورة</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  إصدار فاتورة مبيعات وإرفاق مستند
                </div>
              </div>
            </div>
            <ArrowUpLeft className="w-5 h-5 text-slate-400 group-hover:text-amber-500 shrink-0 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            آخر النشاطات
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {activities.length} عمليات
          </span>
        </div>

        <div className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl divide-y divide-slate-100 dark:divide-[#1A2B50]">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-0.5">
                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  {activity.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {activity.subtitle}
                </div>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {activity.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
