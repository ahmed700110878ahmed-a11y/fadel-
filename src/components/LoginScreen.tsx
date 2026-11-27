import React, { useState } from 'react';
import { Eye, EyeOff, Lock, User, ArrowLeft } from 'lucide-react';
import { UserCredentials } from '../types/finance';

interface LoginScreenProps {
  credentials: UserCredentials;
  onLoginSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  credentials,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === credentials.username && password === credentials.password) {
      setError(null);
      onLoginSuccess();
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleQuickFill = () => {
    setUsername(credentials.username);
    setPassword(credentials.password);
    setError(null);
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-50 dark:bg-[#081022] text-slate-900 dark:text-slate-100 px-4 py-8 sm:px-8 transition-colors duration-200">
      <div className="max-w-md w-full mx-auto flex items-center justify-start">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          النظام المالي المحلي · بدون إنترنت
        </span>
      </div>

      <main className="max-w-md w-full mx-auto my-auto py-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            إدارة الحسابات والمبيعات
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            سجّل الدخول للوصول إلى الدفتر المالي والفواتير والتقارير المحلية
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-6 sm:p-7 shadow-sm space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="login-username"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              اسم المستخدم
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(null);
                }}
                placeholder="admin"
                autoComplete="username"
                className="w-full min-h-[48px] pr-11 pl-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="••••"
                autoComplete="current-password"
                className="w-full min-h-[48px] pr-11 pl-12 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-colors tabular-nums"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-[#081022] font-bold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>دخول</span>
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="pt-2 border-t border-slate-100 dark:border-[#1E3158] flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              البيانات الافتراضية: {credentials.username} / {credentials.password}
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="min-h-[36px] px-2.5 py-1 text-amber-700 dark:text-amber-400 font-medium hover:underline whitespace-nowrap shrink-0"
            >
              تعبئة سريعة
            </button>
          </div>
        </form>
      </main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-500">
        واجهة Material 3 · أزرق كحلي وذهبي
      </footer>
    </div>
  );
};
