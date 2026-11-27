import React, { useState } from 'react';
import {
  Moon,
  Sun,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  ArrowRight,
  LogOut,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AccountRecord, InvoiceRecord, UserCredentials } from '../types/finance';
import { exportToExcel, exportToPdf } from '../utils/exportReports';

interface SettingsScreenProps {
  credentials: UserCredentials;
  accounts: AccountRecord[];
  invoices: InvoiceRecord[];
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onUpdateCredentials: (next: UserCredentials) => void;
  onLogout: () => void;
}

type SettingsSubView = 'main' | 'export' | 'about';

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  credentials,
  accounts,
  invoices,
  isDarkMode,
  onToggleDarkMode,
  onUpdateCredentials,
  onLogout,
}) => {
  const [subView, setSubView] = useState<SettingsSubView>('main');
  const [username, setUsername] = useState(credentials.username);
  const [password, setPassword] = useState(credentials.password);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportingType, setExportingType] = useState<'pdf' | 'excel' | null>(null);

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setFeedback('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    onUpdateCredentials({
      username: username.trim(),
      password: password.trim(),
    });
    setFeedback('تم تحديث بيانات الدخول بنجاح');
  };

  const handleExportPdf = async () => {
    setFeedback(null);
    setExportError(null);
    setExportingType('pdf');
    try {
      const filename = await exportToPdf(accounts, invoices);
      setFeedback(`تم تصدير تقرير PDF بنجاح (${filename})`);
    } catch {
      setExportError('تعذر إنشاء ملف PDF. يرجى المحاولة مرة أخرى.');
    } finally {
      setExportingType(null);
    }
  };

  const handleExportExcel = () => {
    setFeedback(null);
    setExportError(null);
    setExportingType('excel');
    try {
      const filename = exportToExcel(accounts, invoices);
      setFeedback(`تم تصدير ملف Excel بنجاح (${filename})`);
    } catch {
      setExportError('تعذر إنشاء ملف Excel. يرجى المحاولة مرة أخرى.');
    } finally {
      setExportingType(null);
    }
  };

  if (subView === 'export') {
    return (
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setExportError(null);
              setSubView('main');
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors cursor-pointer"
            aria-label="رجوع إلى الإعدادات"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              تصدير البيانات
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اختر صيغة التصدير المناسبة لتقارير الحسابات والفواتير
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-5 sm:p-6 space-y-4">
          <button
            type="button"
            disabled={exportingType !== null}
            onClick={handleExportPdf}
            className="w-full min-h-[68px] p-4 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-70 text-[#081022] flex items-center justify-between gap-4 transition-colors text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#081022]/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base">تصدير PDF</div>
                <div className="text-xs text-[#081022]/75">
                  تقرير مالي منسق للطباعة والمشاركة
                </div>
              </div>
            </div>
            {exportingType === 'pdf' ? (
              <Loader2 className="w-5 h-5 shrink-0 animate-spin" />
            ) : (
              <Download className="w-5 h-5 shrink-0" />
            )}
          </button>

          <button
            type="button"
            disabled={exportingType !== null}
            onClick={handleExportExcel}
            className="w-full min-h-[68px] p-4 rounded-2xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] hover:border-amber-500/60 disabled:opacity-70 text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4 transition-colors text-right cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base">تصدير Excel</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  جداول بيانات الحسابات والفواتير بصيغة XLSX
                </div>
              </div>
            </div>
            {exportingType === 'excel' ? (
              <Loader2 className="w-5 h-5 text-amber-500 shrink-0 animate-spin" />
            ) : (
              <Download className="w-5 h-5 text-slate-400 shrink-0" />
            )}
          </button>

          {feedback && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="break-all">{feedback}</span>
            </div>
          )}

          {exportError && (
            <div className="flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{exportError}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (subView === 'about') {
    return (
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors cursor-pointer"
            aria-label="رجوع إلى الإعدادات"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            حول التطبيق
          </h2>
        </div>

        <div className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              نظام إدارة الحسابات والمبيعات
            </h3>
            <p className="text-xs text-amber-700 dark:text-amber-400">
              المرحلة الأولى · واجهات Material 3 (بدون إنترنت)
            </p>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            تطبيق احترافي مصمم لإدارة حسابات العملاء والموردين وفواتير المبيعات وتوثيق السندات بالكاميرا محلياً بالكامل بدون الحاجة للاتصال بالإنترنت.
          </p>
          <div className="pt-3 border-t border-slate-100 dark:border-[#1E3158] space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex justify-between">
              <span>مصمم التطبيق</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">المهندس /فاضل السوادي</span>
            </div>
            <div className="flex justify-between">
              <span>بيئة العمل</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">محلي (Offline)</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          الإعدادات
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          تخصيص المظهر وبيانات الدخول وخيارات تصدير البيانات
        </p>
      </div>

      {/* Night / Day Mode Toggle */}
      <section className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </div>
          <div>
            <div className="font-semibold text-sm text-slate-900 dark:text-white">
              المظهر الليلي / النهاري
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isDarkMode ? 'الوضع الليلي (أزرق كحلي داكن) مفعل' : 'الوضع النهاري الفاتح مفعل'}
            </div>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isDarkMode}
          onClick={onToggleDarkMode}
          className={`relative w-14 h-8 rounded-full transition-colors p-1 cursor-pointer shrink-0 ${
            isDarkMode ? 'bg-amber-500' : 'bg-slate-300'
          }`}
        >
          <span
            className={`block w-6 h-6 rounded-full bg-white transition-transform ${
              isDarkMode ? '-translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </section>

      {/* Change Username & Password */}
      <form
        onSubmit={handleSaveCredentials}
        className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            تغيير اسم المستخدم وكلمة المرور
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label htmlFor="set-username" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              اسم المستخدم
            </label>
            <input
              id="set-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setFeedback(null);
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="set-password" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              كلمة المرور
            </label>
            <input
              id="set-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFeedback(null);
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 tabular-nums"
            />
          </div>
        </div>

        {feedback && (
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-xl px-3.5 py-2.5">
            {feedback}
          </div>
        )}

        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] text-sm font-bold transition-colors cursor-pointer"
        >
          حفظ بيانات الدخول
        </button>
      </form>

      {/* Export Data & About */}
      <section className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl divide-y divide-slate-100 dark:divide-[#1A2B50] overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setSubView('export');
          }}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-[#152447]/60 transition-colors text-right cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                تصدير البيانات
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                تصدير PDF وتصدير Excel
              </div>
            </div>
          </div>
          <span className="text-xs text-slate-400">فتح</span>
        </button>

        <button
          type="button"
          onClick={() => setSubView('about')}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-[#152447]/60 transition-colors text-right cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                حول التطبيق
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                معلومات النسخة والعمل بدون إنترنت
              </div>
            </div>
          </div>
          <span className="text-xs text-slate-400">عرض</span>
        </button>
      </section>

      <button
        type="button"
        onClick={onLogout}
        className="w-full min-h-[48px] px-5 py-3 rounded-2xl border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>تسجيل الخروج</span>
      </button>
    </div>
  );
};
