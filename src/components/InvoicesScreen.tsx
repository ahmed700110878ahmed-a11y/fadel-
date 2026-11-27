import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Camera,
  ArrowRight,
  Paperclip,
  Check,
  X,
  FileText,
  Aperture,
  RotateCcw,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  ChevronDown,
  Pencil,
  Trash2,
} from 'lucide-react';
import { AccountRecord, InvoiceRecord } from '../types/finance';
import { calculateAccountTotals, formatCurrency } from '../data/mockData';

interface InvoicesScreenProps {
  invoices: InvoiceRecord[];
  accounts: AccountRecord[];
  isCreatingMode: boolean;
  onSetCreatingMode: (open: boolean) => void;
  onCreateInvoice: (invoice: InvoiceRecord) => void;
  onUpdateInvoice: (updatedInvoice: InvoiceRecord, previousInvoice: InvoiceRecord) => void;
  onDeleteInvoice: (invoice: InvoiceRecord) => void;
}

export const InvoicesScreen: React.FC<InvoicesScreenProps> = ({
  invoices,
  accounts,
  isCreatingMode,
  onSetCreatingMode,
  onCreateInvoice,
  onUpdateInvoice,
  onDeleteInvoice,
}) => {
  const [showAttachOptions, setShowAttachOptions] = useState(false);
  const [showCameraView, setShowCameraView] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);

  const [personName, setPersonName] = useState('');
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isFilteringAccounts, setIsFilteringAccounts] = useState(false);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [hasDocument, setHasDocument] = useState(false);
  const [documentLabel, setDocumentLabel] = useState('');
  const [documentImage, setDocumentImage] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingInvoice, setEditingInvoice] = useState<InvoiceRecord | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<InvoiceRecord | null>(null);

  const [viewingInvoiceImage, setViewingInvoiceImage] = useState<{
    title: string;
    src: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileUploadInputRef = useRef<HTMLInputElement | null>(null);
  const accountDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setShowAccountDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!showCameraView || capturedPreview) {
      stopCameraStream();
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      setCameraError(null);
      setCameraReady(false);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('المتصفح لا يدعم فتح الكاميرا مباشرة. استخدم زر كاميرا الهاتف أدناه.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'تعذر الوصول إلى الكاميرا مباشرة (تحقق من صلاحية الكاميرا أو استخدم زر كاميرا الجهاز أدناه).'
          );
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [showCameraView, facingMode, capturedPreview]);

  const resetForm = () => {
    stopCameraStream();
    setEditingInvoice(null);
    setPersonName('');
    setShowAccountDropdown(false);
    setIsFilteringAccounts(false);
    setAmount('');
    setNotes('');
    setHasDocument(false);
    setDocumentLabel('');
    setDocumentImage(undefined);
    setCapturedPreview(null);
    setCameraError(null);
    setFormError(null);
    setShowAttachOptions(false);
    setShowCameraView(false);
  };

  useEffect(() => {
    if (!isCreatingMode) {
      setEditingInvoice(null);
    }
  }, [isCreatingMode]);

  const handleStartEditInvoice = (invoice: InvoiceRecord) => {
    stopCameraStream();
    setEditingInvoice(invoice);
    setPersonName(invoice.personName);
    setAmount(String(invoice.amount));
    setNotes(invoice.notes);
    setHasDocument(invoice.hasDocument);
    setDocumentLabel(invoice.documentLabel ?? '');
    setDocumentImage(invoice.documentImage);
    setCapturedPreview(null);
    setCameraError(null);
    setFormError(null);
    setShowAttachOptions(false);
    setShowCameraView(false);
    setShowAccountDropdown(false);
    setIsFilteringAccounts(false);
    onSetCreatingMode(true);
  };

  const handleOpenLiveCamera = () => {
    setShowAttachOptions(false);
    setCapturedPreview(null);
    setCameraError(null);
    setShowCameraView(true);
  };

  const handleTakePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopCameraStream();
    setCapturedPreview(dataUrl);
  };

  const handleConfirmPhoto = () => {
    if (!capturedPreview) return;
    const docCode = Math.floor(100 + Math.random() * 900);
    setHasDocument(true);
    setDocumentLabel(`صورة مستند #${docCode}`);
    setDocumentImage(capturedPreview);
    setCapturedPreview(null);
    setShowCameraView(false);
  };

  const handleNativeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const docCode = Math.floor(100 + Math.random() * 900);
        setHasDocument(true);
        setDocumentLabel(`صورة مستند #${docCode}`);
        setDocumentImage(reader.result);
        setShowAttachOptions(false);
        setShowCameraView(false);
        setCapturedPreview(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!personName.trim()) {
      setFormError('يرجى إدخال اسم العميل');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setFormError('يرجى إدخال مبلغ صحيح أكبر من الصفر');
      return;
    }

    if (editingInvoice) {
      const updatedInvoice: InvoiceRecord = {
        ...editingInvoice,
        personName: personName.trim(),
        amount: numericAmount,
        notes: notes.trim() || 'فاتورة مبيعات',
        hasDocument,
        documentLabel: hasDocument ? documentLabel || 'مستند مرفق' : undefined,
        documentImage: hasDocument ? documentImage : undefined,
      };
      onUpdateInvoice(updatedInvoice, editingInvoice);
      resetForm();
      onSetCreatingMode(false);
      return;
    }

    const newInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 899)}`,
      personName: personName.trim(),
      amount: numericAmount,
      date: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || 'فاتورة مبيعات جديدة',
      hasDocument,
      documentLabel: hasDocument ? documentLabel : undefined,
      documentImage: hasDocument ? documentImage : undefined,
      status: 'pending',
    };

    onCreateInvoice(newInvoice);
    resetForm();
    onSetCreatingMode(false);
  };

  if (showCameraView) {
    return (
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                setCapturedPreview(null);
                setShowCameraView(false);
              }}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="إغلاق الكاميرا"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                التقاط صورة المستند
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                وجّه الكاميرا نحو المستند واضغط تصوير لربطه بالفاتورة
              </p>
            </div>
          </div>

          {!capturedPreview && (
            <button
              type="button"
              onClick={() =>
                setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
              }
              aria-label="تبديل الكاميرا"
              className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تبديل</span>
            </button>
          )}
        </div>

        <div className="bg-[#060C1A] border border-[#1E3158] rounded-3xl p-4 sm:p-5 space-y-5 text-white">
          {/* Live Camera Video or Captured Image Preview */}
          <div className="relative aspect-[3/4] max-h-[420px] w-full mx-auto rounded-2xl bg-[#0B152C] border border-[#243A66] overflow-hidden flex items-center justify-center">
            {capturedPreview ? (
              <img
                src={capturedPreview}
                alt="معاينة الصورة الملتقطة"
                className="w-full h-full object-contain bg-black"
              />
            ) : cameraError ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                  <Camera className="w-7 h-7 text-amber-400" />
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold text-sm cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>فتح كاميرا الجهاز</span>
                </button>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B152C]/90 text-xs text-slate-300 gap-2">
                    <Camera className="w-7 h-7 text-amber-400" />
                    <span>جاري تشغيل الكاميرا...</span>
                  </div>
                )}
                {/* Viewfinder Guides */}
                <div className="pointer-events-none absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-amber-400 rounded-tr-lg" />
                <div className="pointer-events-none absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-amber-400 rounded-tl-lg" />
                <div className="pointer-events-none absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-amber-400 rounded-br-lg" />
                <div className="pointer-events-none absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-amber-400 rounded-bl-lg" />
              </>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleNativeFileChange}
            className="hidden"
          />

          {capturedPreview ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCapturedPreview(null)}
                className="min-h-[48px] px-4 rounded-xl border border-[#243A66] text-slate-200 hover:bg-[#132140] text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة التصوير</span>
              </button>
              <button
                type="button"
                onClick={handleConfirmPhoto}
                className="flex-1 min-h-[50px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>اعتماد وربط الصورة</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setShowCameraView(false);
                }}
                className="min-h-[48px] px-5 rounded-xl border border-[#243A66] text-slate-300 hover:bg-[#132140] text-sm font-medium transition-colors cursor-pointer"
              >
                إلغاء
              </button>

              <button
                type="button"
                disabled={!cameraReady}
                onClick={handleTakePhoto}
                className="flex-1 min-h-[52px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-[#081022] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Aperture className="w-5 h-5" />
                <span>تصوير</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isCreatingMode) {
    return (
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              resetForm();
              onSetCreatingMode(false);
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors cursor-pointer"
            aria-label="رجوع إلى الفواتير"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {editingInvoice ? `تعديل الفاتورة ${editingInvoice.invoiceNumber}` : 'إنشاء فاتورة جديدة'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تعبئة تفاصيل الفاتورة وإرفاق صورة الوثيقة عبر الكاميرا
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSaveInvoice}
          className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div ref={accountDropdownRef} className="space-y-1.5 relative">
            <label htmlFor="inv-person" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              اسم العميل أو الحساب
            </label>
            <div className="relative">
              <input
                id="inv-person"
                type="text"
                value={personName}
                onFocus={() => {
                  setIsFilteringAccounts(false);
                  setShowAccountDropdown(true);
                }}
                onClick={() => {
                  setIsFilteringAccounts(false);
                  setShowAccountDropdown(true);
                }}
                onChange={(e) => {
                  setPersonName(e.target.value);
                  setIsFilteringAccounts(true);
                  setShowAccountDropdown(true);
                  setFormError(null);
                }}
                placeholder="اضغط لاختيار العميل أو الحساب"
                autoComplete="off"
                className="w-full min-h-[48px] pr-4 pl-16 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
              <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center">
                {personName && (
                  <button
                    type="button"
                    onClick={() => {
                      setPersonName('');
                      setIsFilteringAccounts(false);
                      setShowAccountDropdown(true);
                    }}
                    aria-label="مسح الاسم"
                    className="min-w-[34px] min-h-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsFilteringAccounts(false);
                    setShowAccountDropdown((prev) => !prev);
                  }}
                  aria-label="عرض قائمة الحسابات"
                  className="min-w-[36px] min-h-[38px] flex items-center justify-center text-slate-500 dark:text-slate-300 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showAccountDropdown ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>
            </div>

            {showAccountDropdown && (
              <div className="absolute z-30 left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#132140] border border-slate-200 dark:border-[#243A66] rounded-2xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E3158]">
                {(isFilteringAccounts
                  ? accounts.filter((acc) =>
                      acc.personName.toLowerCase().includes(personName.trim().toLowerCase())
                    )
                  : accounts
                ).length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    لا يوجد حساب مطابق — يمكنك المتابعة بالاسم المكتوب
                  </div>
                ) : (
                  (isFilteringAccounts
                    ? accounts.filter((acc) =>
                        acc.personName.toLowerCase().includes(personName.trim().toLowerCase())
                      )
                    : accounts
                  ).map((acc) => {
                    const computed = calculateAccountTotals(acc.totalDelivered, acc.totalInvoices);
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setPersonName(acc.personName);
                          setShowAccountDropdown(false);
                          setIsFilteringAccounts(false);
                          setFormError(null);
                        }}
                        className={`w-full min-h-[48px] px-4 py-2.5 text-right flex items-center justify-between gap-3 hover:bg-amber-500/10 transition-colors cursor-pointer ${
                          personName === acc.personName
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <span className="text-sm font-semibold truncate">{acc.personName}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {computed.debt > 0
                            ? `الدين: ${formatCurrency(computed.debt)}`
                            : `المتبقي: ${formatCurrency(computed.remaining)}`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="inv-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              مبلغ الفاتورة (ر.س)
            </label>
            <input
              id="inv-amount"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setFormError(null);
              }}
              placeholder="0"
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="inv-notes" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              البيان والملاحظات
            </label>
            <textarea
              id="inv-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="تفاصيل الأصناف أو شروط السداد..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#152342] border border-slate-200 dark:border-[#243A66] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
            />
          </div>

          {/* Attach Document Button */}
          <div className="pt-1 space-y-3">
            <button
              type="button"
              onClick={() => setShowAttachOptions((prev) => !prev)}
              className={`w-full min-h-[54px] px-4 rounded-xl border flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                hasDocument
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                  : 'bg-slate-50 dark:bg-[#152342] border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              {hasDocument ? <Check className="w-5 h-5" /> : <Paperclip className="w-5 h-5" />}
              <span>{hasDocument ? `تم إرفاق: ${documentLabel}` : 'إرفاق مستند'}</span>
            </button>

            {showAttachOptions && (
              <div className="bg-slate-50 dark:bg-[#132140] border border-slate-200 dark:border-[#243A66] rounded-2xl p-3 space-y-2">
                <button
                  type="button"
                  onClick={handleOpenLiveCamera}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  <span>التقاط صورة</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileUploadInputRef.current?.click()}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#172647] border border-slate-200 dark:border-[#243A66] text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 hover:border-amber-500/50 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>اختيار صورة من الجهاز</span>
                </button>

                <input
                  ref={fileUploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleNativeFileChange}
                  className="hidden"
                />
              </div>
            )}

            {hasDocument && (
              <div className="bg-slate-50 dark:bg-[#132140] border border-slate-200 dark:border-[#243A66] rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {documentImage && (
                    <img
                      src={documentImage}
                      alt="المستند المرفق"
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-[#243A66] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {documentLabel}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      مرتبط بالفاتورة وجاهز للحفظ
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasDocument(false);
                    setDocumentLabel('');
                    setDocumentImage(undefined);
                  }}
                  className="min-h-[36px] px-2.5 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer shrink-0"
                >
                  إزالة
                </button>
              </div>
            )}
          </div>

          {formError && (
            <div className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3.5 py-2.5">
              {formError}
            </div>
          )}

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onSetCreatingMode(false);
              }}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-[#243A66] text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-[#172647] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] font-bold transition-colors cursor-pointer"
            >
              {editingInvoice ? 'حفظ التعديلات' : 'حفظ الفاتورة'}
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
            الفواتير
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            قائمة فواتير المبيعات والوثائق المصورة المرتبطة بها
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            onSetCreatingMode(true);
          }}
          className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#081022] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء فاتورة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {invoices.map((invoice) => (
          <article
            key={invoice.id}
            className="bg-white dark:bg-[#0F1B35] border border-slate-200 dark:border-[#1E3158] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                    {invoice.invoiceNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{invoice.date}</span>
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {invoice.personName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {invoice.notes}
                </p>
              </div>
              <div className="text-left shrink-0">
                <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatCurrency(invoice.amount)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {invoice.status === 'paid'
                    ? 'مدفوعة'
                    : invoice.status === 'partial'
                    ? 'مدفوعة جزئياً'
                    : 'قيد التحصيل'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#1A2B50] flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                {invoice.hasDocument ? (
                  invoice.documentImage ? (
                    <button
                      type="button"
                      onClick={() =>
                        setViewingInvoiceImage({
                          title: `${invoice.invoiceNumber} · ${invoice.documentLabel ?? 'مستند مرفق'}`,
                          src: invoice.documentImage!,
                        })
                      }
                      className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{invoice.documentLabel ?? 'عرض المستند المصور'}</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                      <Paperclip className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{invoice.documentLabel ?? 'مستند مرفق'}</span>
                    </span>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>بدون مستند مرفق</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartEditInvoice(invoice)}
                  aria-label={`تعديل فاتورة ${invoice.invoiceNumber}`}
                  className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#172647] hover:bg-amber-500/20 text-slate-700 dark:text-slate-200 hover:text-amber-700 dark:hover:text-amber-400 inline-flex items-center gap-1 font-medium transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingInvoice(invoice)}
                  aria-label={`حذف فاتورة ${invoice.invoiceNumber}`}
                  className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#172647] hover:bg-red-500/15 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1 font-medium transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Delete Invoice Confirmation Dialog */}
      {deletingInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`حذف فاتورة ${deletingInvoice.invoiceNumber}`}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-[#0F1B35] border-t sm:border border-slate-200 dark:border-[#1E3158] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  تأكيد حذف الفاتورة
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {deletingInvoice.invoiceNumber} · {deletingInvoice.personName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeletingInvoice(null)}
                aria-label="إغلاق"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#172647] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              هل أنت متأكد من حذف هذه الفاتورة بقيمة{' '}
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(deletingInvoice.amount)}
              </span>
              ؟ سيتم تحديث إجمالي الفواتير والمتبقي والدين للحساب تلقائياً.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeletingInvoice(null)}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-200 dark:border-[#243A66] text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteInvoice(deletingInvoice);
                  setDeletingInvoice(null);
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Captured Document Preview Lightbox */}
      {viewingInvoiceImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#0B152C] border border-[#1E3158] rounded-3xl overflow-hidden text-white">
            <div className="px-4 py-3 border-b border-[#1E3158] flex items-center justify-between">
              <span className="text-sm font-bold truncate">{viewingInvoiceImage.title}</span>
              <button
                type="button"
                onClick={() => setViewingInvoiceImage(null)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#172647] cursor-pointer"
                aria-label="إغلاق المعاينة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={viewingInvoiceImage.src}
                alt={viewingInvoiceImage.title}
                className="max-h-[68vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* Material 3 FAB for Mobile */}
      <button
        type="button"
        onClick={() => {
          resetForm();
          onSetCreatingMode(true);
        }}
        aria-label="إنشاء فاتورة جديدة"
        className="sm:hidden fixed bottom-20 left-4 z-30 w-14 h-14 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#081022] shadow-lg shadow-amber-500/25 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
};
