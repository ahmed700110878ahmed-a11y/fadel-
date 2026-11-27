import React, { useState } from 'react';
import {
  Plus,
  Search,
  ArrowRight,
  CheckCircle2,
  Clock,
  MoreVertical,
  Pencil,
  Trash2,
  X,
  UserPlus,
} from 'lucide-react';
import { AccountRecord, AccountStatus } from '../types/finance';
import { calculateAccountTotals, formatCurrency } from '../data/mockData';

interface AccountsScreenProps {
  accounts: AccountRecord[];
  isAddingMode: boolean;
  onSetAddingMode: (open: boolean) => void;
  onAddAccount: (account: AccountRecord) => void;
  onUpdateAccount: (account: AccountRecord, activityTitle: string) => void;
  onDeleteAccount: (account: AccountRecord) => void;
}

type AccountActionMode = 'menu' | 'add_data' | 'edit' | 'delete_confirm';

export const AccountsScreen: React.FC<AccountsScreenProps> = ({
  accounts,
  isAddingMode,
  onSetAddingMode,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');

  // New Account Form State
  const [personName, setPersonName] = useState('');
  const [phone, setPhone] = useState('');
  const [totalInvoices, setTotalInvoices] = useState('');
  const [totalDelivered, setTotalDelivered] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Per-Person Action Menu & Forms State
  const [selectedAccount, setSelectedAccount] = useState<AccountRecord | null>(null);
  const [actionMode, setActionMode] = useState<AccountActionMode>('menu');

  // Add Data to Existing Person State
  const [extraDelivered, setExtraDelivered] = useState('');
  const [extraInvoices, setExtraInvoices] = useState('');
  const [extraPhone, setExtraPhone] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  // Edit Existing Person State
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editInvoices, setEditInvoices] = useState('');
  const [editDelivered, setEditDelivered] = useState('');

  const filteredAccounts = accounts
    .map((acc) => ({
      ...acc,
      ...calculateAccountTotals(acc.totalDelivered, acc.totalInvoices),
    }))
    .filter((acc) => {
      const matchesSearch = acc.personName.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesStatus = statusFilter === 'all' || acc.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

  const openPersonActions = (account: AccountRecord) => {
    setSelectedAccount(account);
    setActionMode('menu');
    setActionError(null);
  };

  const closePersonModal = () => {
    setSelectedAccount(null);
    setActionMode('menu');
    setActionError(null);
    setExtraDelivered('');
    setExtraInvoices('');
    setExtraPhone('');
  };

  const startAddDataMode = () => {
    if (!selectedAccount) return;
    setExtraDelivered('');
    setExtraInvoices('');
    setExtraPhone(selectedAccount.phone ?? '');
    setActionError(null);
    setActionMode('add_data');
  };

  const startEditMode = () => {
    if (!selectedAccount) return;
    setEditName(selectedAccount.personName);
    setEditPhone(selectedAccount.phone ?? '');
    setEditInvoices(String(selectedAccount.totalInvoices));
    setEditDelivered(String(selectedAccount.totalDelivered));
    setActionError(null);
    setActionMode('edit');
  };

  const handleSaveNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) {
      setFormError('يرجى إدخال اسم الشخص أو الجهة');
      return;
    }

    const computed = calculateAccountTotals(
      Number(totalDelivered) || 0,
      Number(totalInvoices) || 0
    );

    const newAccount: AccountRecord = {
      id: `acc-${Date.now()}`,
      personName: personName.trim(),
      phone: phone.trim() || undefined,
      ...computed,
      lastUpdated: 'الآن',
    };

    onAddAccount(newAccount);
    setPersonName('');
    setPhone('');
    setTotalInvoices('');
    setTotalDelivered('');
    setFormError(null);
    onSetAddingMode(false);
  };

  const handleSaveAddData = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;

    const addDeliveredNum = Math.max(0, Number(extraDelivered) || 0);
    const addInvoicesNum = Math.max(0, Number(extraInvoices) || 0);
    const trimmedPhone = extraPhone.trim();

    if (
      addDeliveredNum === 0 &&
      addInvoicesNum === 0 &&
      trimmedPhone === (selectedAccount.phone ?? '')
    ) {
      setActionError('يرجى إدخال مبلغ مضاف أو رقم جوال لتحديث بيانات الشخص');
      return;
    }

    const computed = calculateAccountTotals(
      selectedAccount.totalDelivered + addDeliveredNum,
      selectedAccount.totalInvoices + addInvoicesNum
    );

    const updated: AccountRecord = {
      ...selectedAccount,
      phone: trimmedPhone || undefined,
      ...computed,
      lastUpdated: 'الآن',
    };

    onUpdateAccount(updated, 'تم إضافة بيانات للحساب');
    closePersonModal();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;

    if (!editName.trim()) {
      setActionError('يرجى إدخال اسم الشخص');
      return;
    }

    const computed = calculateAccountTotals(
      Number(editDelivered) || 0,
      Number(editInvoices) || 0
    );

    const updated: AccountRecord = {
      ...selectedAccount,
      personName: editName.trim(),
      phone: editPhone.trim() || undefined,
      ...computed,
      lastUpdated: 'الآن',
    };

    onUpdateAccount(updated, 'تم تعديل بيانات الحساب');
    closePersonModal();
  };

  const handleConfirmDelete = () => {
    if (!selectedAccount) return;
    onDeleteAccount(selectedAccount);
    closePersonModal();
  };

  if (isAddingMode) {
    return (
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSetAddingMode(false)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors cursor-pointer"
            aria-label="رجوع إلى الحسابات"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              إضافة حساب جديد
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              أدخل بيانات العميل والمبالغ المسجلة في الدفتر
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSaveNewAccount}
          className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="acc-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              اسم الشخص أو المؤسسة
            </label>
            <input
              id="acc-name"
              type="text"
              value={personName}
              onChange={(e) => {
                setPersonName(e.target.value);
                setFormError(null);
              }}
              placeholder="مثال: شركة المدار للتجارة"
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acc-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              رقم الجوال (اختياري)
            </label>
            <input
              id="acc-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XXXXXXXX"
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="acc-invoices" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                إجمالي الفواتير (ر.س)
              </label>
              <input
                id="acc-invoices"
                type="number"
                min="0"
                value={totalInvoices}
                onChange={(e) => setTotalInvoices(e.target.value)}
                placeholder="0"
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="acc-delivered" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                إجمالي المبالغ المسلمة (ر.س)
              </label>
              <input
                id="acc-delivered"
                type="number"
                min="0"
                value={totalDelivered}
                onChange={(e) => setTotalDelivered(e.target.value)}
                placeholder="0"
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 tabular-nums"
              />
            </div>
          </div>

          {formError && (
            <div className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3.5 py-2.5">
              {formError}
            </div>
          )}

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSetAddingMode(false)}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-[#243A66] text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-[#172647] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold transition-colors cursor-pointer"
            >
              حفظ الحساب
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20 sm:pb-8 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            الحسابات
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            استخدم زر خيارات في عمود الإدارة أقصى اليسار للإضافة أو التعديل أو الحذف لكل مستخدم
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSetAddingMode(true)}
          className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة حساب</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الشخص أو الجهة..."
            className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-xl self-start">
          {(
            [
              { key: 'all', label: 'الكل' },
              { key: 'settled', label: 'خالص' },
              { key: 'remaining', label: 'متبقي' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-amber-500 text-[#081022] font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Full-Width View (Zero Horizontal Scroll) */}
      <div className="md:hidden space-y-3">
        {filteredAccounts.length === 0 ? (
          <div className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400">
            لا توجد حسابات مطابقة للبحث الحالي
          </div>
        ) : (
          filteredAccounts.map((acc) => (
            <div
              key={acc.id}
              className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {acc.personName}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {acc.status === 'settled' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        خالص
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                        <Clock className="w-3.5 h-3.5" />
                        متبقي
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{acc.lastUpdated}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openPersonActions(acc)}
                  aria-label={`خيارات ${acc.personName}`}
                  className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-[#172647] hover:bg-amber-500 hover:text-[#081022] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                  <span>خيارات</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-slate-100 dark:border-[#1A2B50] text-xs">
                <div className="flex items-center justify-between gap-1 bg-slate-50 dark:bg-[#132140] rounded-xl px-3 py-2">
                  <span className="text-slate-500 dark:text-slate-400">المسلم</span>
                  <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(acc.totalDelivered)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 bg-slate-50 dark:bg-[#132140] rounded-xl px-3 py-2">
                  <span className="text-slate-500 dark:text-slate-400">الفواتير</span>
                  <span className="font-bold tabular-nums text-slate-800 dark:text-slate-200">
                    {formatCurrency(acc.totalInvoices)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 bg-slate-50 dark:bg-[#132140] rounded-xl px-3 py-2">
                  <span className="text-slate-500 dark:text-slate-400">المتبقي</span>
                  <span className="font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    {formatCurrency(acc.remaining)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 bg-slate-50 dark:bg-[#132140] rounded-xl px-3 py-2">
                  <span className="text-slate-500 dark:text-slate-400">الدين</span>
                  <span className="font-bold tabular-nums text-slate-700 dark:text-slate-300">
                    {formatCurrency(acc.debt)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop & Tablet Full Table View */}
      <div className="hidden md:block bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1E3158] bg-slate-50/80 dark:bg-[#132140] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-3.5 px-4">اسم الشخص</th>
                <th className="py-3.5 px-4">إجمالي المبالغ المسلمة</th>
                <th className="py-3.5 px-4">إجمالي الفواتير</th>
                <th className="py-3.5 px-4">المتبقي</th>
                <th className="py-3.5 px-4">الدين</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-4 text-center">إدارة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1A2B50] text-sm">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    لا توجد حسابات مطابقة للبحث الحالي
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => (
                  <tr
                    key={acc.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#152447]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      <div>{acc.personName}</div>
                      <div className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {acc.phone ? `${acc.phone} · ` : ''}
                        {acc.lastUpdated}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(acc.totalDelivered)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-slate-700 dark:text-slate-200">
                      {formatCurrency(acc.totalInvoices)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums font-medium text-amber-700 dark:text-amber-400">
                      {formatCurrency(acc.remaining)}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-slate-700 dark:text-slate-300">
                      {formatCurrency(acc.debt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {acc.status === 'settled' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          خالص
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <Clock className="w-4 h-4" />
                          متبقي
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openPersonActions(acc)}
                        aria-label={`خيارات ${acc.personName}`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-[#172647] hover:bg-amber-500 hover:text-[#081022] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                        <span>خيارات</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Person Action Dialog (Add Data / Edit / Delete) */}
      {selectedAccount && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`إدارة حساب ${selectedAccount.personName}`}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-[#0F1B35] border-t sm:border border-slate-200 dark:border-[#1E3158] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedAccount.personName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  المسلم {formatCurrency(selectedAccount.totalDelivered)} · المتبقي {formatCurrency(selectedAccount.remaining)} · الدين {formatCurrency(selectedAccount.debt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closePersonModal}
                aria-label="إغلاق"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#172647] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionMode === 'menu' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={startAddDataMode}
                  className="w-full min-h-[54px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold text-sm flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-5 h-5 shrink-0" />
                  <div className="text-right">
                    <div>إضافة</div>
                    <div className="text-xs font-medium text-[#081022]/75">
                      إضافة مبلغ مسلم أو فاتورة أو رقم جوال للشخص
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={startEditMode}
                  className="w-full min-h-[54px] px-4 rounded-2xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] hover:border-amber-500/60 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <Pencil className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="text-right">
                    <div>تعديل</div>
                    <div className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      تعديل الاسم وبيانات الحساب والمبالغ
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActionMode('delete_confirm')}
                  className="w-full min-h-[54px] px-4 rounded-2xl border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-700 dark:text-red-400 font-semibold text-sm flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-5 h-5 shrink-0" />
                  <div className="text-right">
                    <div>حذف</div>
                    <div className="text-xs font-normal text-red-600/80 dark:text-red-400/80">
                      حذف هذا الحساب من سجل الحسابات
                    </div>
                  </div>
                </button>
              </div>
            )}

            {actionMode === 'add_data' && (
              <form onSubmit={handleSaveAddData} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="extra-delivered" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    إضافة مبلغ مسلم جديد (ر.س)
                  </label>
                  <input
                    id="extra-delivered"
                    type="number"
                    min="0"
                    value={extraDelivered}
                    onChange={(e) => {
                      setExtraDelivered(e.target.value);
                      setActionError(null);
                    }}
                    placeholder="0"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="extra-invoices" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    إضافة مبلغ فاتورة جديدة (ر.س)
                  </label>
                  <input
                    id="extra-invoices"
                    type="number"
                    min="0"
                    value={extraInvoices}
                    onChange={(e) => {
                      setExtraInvoices(e.target.value);
                      setActionError(null);
                    }}
                    placeholder="0"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="extra-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    رقم الجوال
                  </label>
                  <input
                    id="extra-phone"
                    type="tel"
                    value={extraPhone}
                    onChange={(e) => {
                      setExtraPhone(e.target.value);
                      setActionError(null);
                    }}
                    placeholder="05XXXXXXXX"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                {actionError && (
                  <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3 py-2">
                    {actionError}
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActionMode('menu')}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-[#243A66] text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    رجوع
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] text-sm font-bold cursor-pointer"
                  >
                    حفظ الإضافة
                  </button>
                </div>
              </form>
            )}

            {actionMode === 'edit' && (
              <form onSubmit={handleSaveEdit} className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="edit-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    اسم الشخص
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      setEditName(e.target.value);
                      setActionError(null);
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    رقم الجوال
                  </label>
                  <input
                    id="edit-phone"
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="edit-invoices" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      إجمالي الفواتير
                    </label>
                    <input
                      id="edit-invoices"
                      type="number"
                      min="0"
                      value={editInvoices}
                      onChange={(e) => setEditInvoices(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="edit-delivered" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      المبالغ المسلمة
                    </label>
                    <input
                      id="edit-delivered"
                      type="number"
                      min="0"
                      value={editDelivered}
                      onChange={(e) => setEditDelivered(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                  </div>
                </div>

                {actionError && (
                  <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3 py-2">
                    {actionError}
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActionMode('menu')}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-[#243A66] text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    رجوع
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] text-sm font-bold cursor-pointer"
                  >
                    حفظ التعديل
                  </button>
                </div>
              </form>
            )}

            {actionMode === 'delete_confirm' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  هل أنت متأكد من حذف حساب <span className="font-bold text-slate-900 dark:text-white">{selectedAccount.personName}</span> نهائياً من القائمة؟
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActionMode('menu')}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-[#243A66] text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="flex-1 min-h-[46px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
                  >
                    تأكيد الحذف
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Material 3 FAB for Mobile */}
      <button
        type="button"
        onClick={() => onSetAddingMode(true)}
        aria-label="إضافة حساب جديد"
        className="sm:hidden fixed bottom-20 left-4 z-30 w-14 h-14 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#081022] shadow-lg shadow-amber-500/25 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
};
