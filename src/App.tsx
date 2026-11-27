import React, { useEffect, useState } from 'react';
import {
  Home,
  BarChart3,
  Wallet,
  ReceiptText,
  Settings,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AccountRecord,
  ActivityRecord,
  InvoiceRecord,
  NavTab,
  UserCredentials,
} from './types/finance';
import {
  INITIAL_ACCOUNTS,
  INITIAL_ACTIVITIES,
  INITIAL_INVOICES,
  calculateAccountTotals,
  formatCurrency,
} from './data/mockData';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { InformationScreen } from './components/InformationScreen';
import { AccountsScreen } from './components/AccountsScreen';
import { InvoicesScreen } from './components/InvoicesScreen';
import { SettingsScreen } from './components/SettingsScreen';

interface NavItemConfig {
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'info', label: 'المعلومات', icon: BarChart3 },
  { id: 'accounts', label: 'الحسابات', icon: Wallet },
  { id: 'invoices', label: 'الفواتير', icon: ReceiptText },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [credentials, setCredentials] = useState<UserCredentials>({
    username: 'admin',
    password: '1234',
  });

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  const [accounts, setAccounts] = useState<AccountRecord[]>(INITIAL_ACCOUNTS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [activities, setActivities] = useState<ActivityRecord[]>(INITIAL_ACTIVITIES);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setIsAddingAccount(false);
    setIsCreatingInvoice(false);
  };

  const handleRefreshHome = () => {
    const nowTime = new Intl.DateTimeFormat('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم تحديث الملخص المالي',
        subtitle: `مزامنة السجلات المحلية (${accounts.length} حسابات · ${invoices.length} فواتير)`,
        timestamp: `اليوم · ${nowTime}`,
        type: 'system',
      },
      ...prev,
    ]);
  };

  const handleAddAccount = (newAccount: AccountRecord) => {
    setAccounts((prev) => [newAccount, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم إضافة حساب جديد',
        subtitle: `${newAccount.personName} · إجمالي ${formatCurrency(newAccount.totalInvoices)}`,
        timestamp: 'الآن',
        type: 'account',
      },
      ...prev,
    ]);
  };

  const handleUpdateAccount = (updatedAccount: AccountRecord, activityTitle: string) => {
    const normalized = {
      ...updatedAccount,
      ...calculateAccountTotals(updatedAccount.totalDelivered, updatedAccount.totalInvoices),
    };
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === normalized.id ? normalized : acc))
    );
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: activityTitle,
        subtitle: `${normalized.personName} · المسلم ${formatCurrency(normalized.totalDelivered)} · المتبقي ${formatCurrency(normalized.remaining)} · الدين ${formatCurrency(normalized.debt)}`,
        timestamp: 'الآن',
        type: 'account',
      },
      ...prev,
    ]);
  };

  const handleDeleteAccount = (account: AccountRecord) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== account.id));
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم حذف حساب',
        subtitle: `${account.personName}`,
        timestamp: 'الآن',
        type: 'account',
      },
      ...prev,
    ]);
  };

  const handleCreateInvoice = (newInvoice: InvoiceRecord) => {
    setInvoices((prev) => [newInvoice, ...prev]);
    setAccounts((prev) =>
      prev.map((target) => {
        if (target.personName.trim() !== newInvoice.personName.trim()) {
          return target;
        }
        const nextInvoices = Math.max(0, target.totalInvoices + newInvoice.amount);
        return {
          ...target,
          ...calculateAccountTotals(target.totalDelivered, nextInvoices),
          lastUpdated: 'الآن',
        };
      })
    );

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم إنشاء فاتورة',
        subtitle: `فاتورة ${newInvoice.invoiceNumber} · ${newInvoice.personName} (${formatCurrency(newInvoice.amount)})`,
        timestamp: 'الآن',
        type: 'invoice',
      },
      ...prev,
    ]);
  };

  const handleUpdateInvoice = (
    updatedInvoice: InvoiceRecord,
    previousInvoice: InvoiceRecord
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === updatedInvoice.id ? updatedInvoice : inv))
    );

    const prevName = previousInvoice.personName.trim();
    const nextName = updatedInvoice.personName.trim();

    setAccounts((prev) =>
      prev.map((target) => {
        const targetName = target.personName.trim();
        let nextInvoices = target.totalInvoices;
        let touched = false;

        if (prevName === nextName && targetName === nextName) {
          nextInvoices = Math.max(
            0,
            target.totalInvoices - previousInvoice.amount + updatedInvoice.amount
          );
          touched = true;
        } else {
          if (targetName === prevName) {
            nextInvoices = Math.max(0, nextInvoices - previousInvoice.amount);
            touched = true;
          }
          if (targetName === nextName) {
            nextInvoices = Math.max(0, nextInvoices + updatedInvoice.amount);
            touched = true;
          }
        }

        if (!touched) {
          return target;
        }

        return {
          ...target,
          ...calculateAccountTotals(target.totalDelivered, nextInvoices),
          lastUpdated: 'الآن',
        };
      })
    );

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم تعديل فاتورة',
        subtitle: `فاتورة ${updatedInvoice.invoiceNumber} · ${updatedInvoice.personName} (${formatCurrency(updatedInvoice.amount)})`,
        timestamp: 'الآن',
        type: 'invoice',
      },
      ...prev,
    ]);
  };

  const handleDeleteInvoice = (deletedInvoice: InvoiceRecord) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== deletedInvoice.id));
    setAccounts((prev) =>
      prev.map((target) => {
        if (target.personName.trim() !== deletedInvoice.personName.trim()) {
          return target;
        }
        const nextInvoices = Math.max(0, target.totalInvoices - deletedInvoice.amount);
        return {
          ...target,
          ...calculateAccountTotals(target.totalDelivered, nextInvoices),
          lastUpdated: 'الآن',
        };
      })
    );

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title: 'تم حذف فاتورة',
        subtitle: `فاتورة ${deletedInvoice.invoiceNumber} · ${deletedInvoice.personName} (${formatCurrency(deletedInvoice.amount)})`,
        timestamp: 'الآن',
        type: 'invoice',
      },
      ...prev,
    ]);
  };

  if (!isLoggedIn) {
    return (
      <LoginScreen
        credentials={credentials}
        onLoginSuccess={() => setIsLoggedIn(true)}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#081022] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors duration-200">
      {/* Desktop Material 3 Navigation Rail / Sidebar (RTL Right Side) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#0B152C] border-l border-slate-200 dark:border-[#1E3158] p-4 shrink-0">
        <div className="space-y-6">
          <div className="px-3 pt-2 pb-4 border-b border-slate-100 dark:border-[#1E3158]">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap">
              دفتر الحسابات والمبيعات
            </h1>
          </div>

          <nav aria-label="القائمة الرئيسية" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full min-h-[48px] px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-[#081022]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#152342]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/90 dark:bg-[#0B152C]/90 backdrop-blur-md border-b border-slate-200 dark:border-[#1E3158] flex items-center justify-between gap-4">
          <h1 className="text-base font-bold text-slate-900 dark:text-white truncate">
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'الحسابات والمبيعات'}
          </h1>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${isAddingAccount}-${isCreatingInvoice}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'home' && (
                <HomeScreen
                  username={credentials.username}
                  activities={activities}
                  onRefresh={handleRefreshHome}
                  onQuickAddAccount={() => {
                    setActiveTab('accounts');
                    setIsAddingAccount(true);
                  }}
                  onQuickCreateInvoice={() => {
                    setActiveTab('invoices');
                    setIsCreatingInvoice(true);
                  }}
                />
              )}

              {activeTab === 'info' && (
                <InformationScreen accounts={accounts} invoices={invoices} />
              )}

              {activeTab === 'accounts' && (
                <AccountsScreen
                  accounts={accounts}
                  isAddingMode={isAddingAccount}
                  onSetAddingMode={setIsAddingAccount}
                  onAddAccount={handleAddAccount}
                  onUpdateAccount={handleUpdateAccount}
                  onDeleteAccount={handleDeleteAccount}
                />
              )}

              {activeTab === 'invoices' && (
                <InvoicesScreen
                  invoices={invoices}
                  accounts={accounts}
                  isCreatingMode={isCreatingInvoice}
                  onSetCreatingMode={setIsCreatingInvoice}
                  onCreateInvoice={handleCreateInvoice}
                  onUpdateInvoice={handleUpdateInvoice}
                  onDeleteInvoice={handleDeleteInvoice}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsScreen
                  credentials={credentials}
                  accounts={accounts}
                  invoices={invoices}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                  onUpdateCredentials={setCredentials}
                  onLogout={() => {
                    setIsLoggedIn(false);
                    setActiveTab('home');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Material 3 Bottom Navigation Bar (Mobile & Tablet) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#0B152C]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#1E3158] grid grid-cols-5 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabChange(item.id)}
              className="min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer group"
            >
              <div
                className={`px-3.5 py-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive
                    ? 'font-bold text-amber-700 dark:text-amber-400'
                    : 'font-medium text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
