import React, { useState } from 'react';
import { X, Copy, Check, FileCode2 } from 'lucide-react';
import { KOTLIN_FILES } from '../data/kotlinSourceFiles';

interface KotlinCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KotlinCodeModal: React.FC<KotlinCodeModalProps> = ({ isOpen, onClose }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeFile = KOTLIN_FILES[activeIndex];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="كود Kotlin و Jetpack Compose"
    >
      <div className="w-full max-w-5xl h-[88vh] bg-white dark:bg-[#0B152C] border border-slate-200 dark:border-[#1E3158] rounded-3xl flex flex-col overflow-hidden shadow-2xl">
        <header className="px-5 py-4 border-b border-slate-200 dark:border-[#1E3158] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCode2 className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-bold text-base text-slate-900 dark:text-white truncate">
                كود Android الأصلي (Kotlin + Jetpack Compose)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeFile.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الكود"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#172647] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* File list */}
          <aside className="md:w-64 border-b md:border-b-0 md:border-l border-slate-200 dark:border-[#1E3158] p-3 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto shrink-0 bg-slate-50/70 dark:bg-[#081022]">
            {KOTLIN_FILES.map((file, idx) => (
              <button
                key={file.filename}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setCopied(false);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-right text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-amber-500 text-[#081022] font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#152342]'
                }`}
              >
                <div dir="ltr" className="text-left font-mono">
                  {file.filename}
                </div>
              </button>
            ))}
          </aside>

          {/* Code view */}
          <div className="flex-1 flex flex-col min-h-0 min-w-0">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-[#1E3158] flex items-center justify-between gap-3 bg-slate-50 dark:bg-[#0F1B35]">
              <span dir="ltr" className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                app/src/main/java/com/finance/offlineledger/{activeFile.packagePath}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#081022] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ الملف'}</span>
              </button>
            </div>

            <pre
              dir="ltr"
              className="flex-1 p-4 sm:p-5 overflow-auto text-xs leading-relaxed font-mono text-slate-800 dark:text-slate-200 bg-white dark:bg-[#081022] text-left"
            >
              <code>{activeFile.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
