import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ShieldCheck,
} from 'lucide-react';
import { DEFAULT_DEPOSIT_METHODS, RECHARGE_AMOUNTS } from '../data/plans';
import type { DepositMethodConfig, DepositRequest } from '../types';

export const BKASH_LOGO_SRC = '/assets/aistudio/299572c85fd28ca7b86ccb6e62c19c56_22aa8331.jpg';
export const NAGAD_LOGO_SRC = '/assets/aistudio/c43e6d712c93e777c116df19a926085b_160e1948.jpg';

export function getWalletLogo(methodName: string): string | null {
  const n = methodName.toLowerCase();
  if (n.includes('bkash')) return BKASH_LOGO_SRC;
  if (n.includes('nagad')) return NAGAD_LOGO_SRC;
  return null;
}

interface RechargeViewProps {
  balance: number;
  depositMethods?: DepositMethodConfig[];
  depositRequests?: DepositRequest[];
  minDeposit?: number;
  onBack: () => void;
  onHistory: () => void;
  onDeposit: (amount: number, method: string, trxId?: string, senderNumber?: string) => void;
}

const maskPhone = (phone: string) => {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 6)}****${digits.slice(-3)}`;
};

const getStatusLabel = (status: string) => {
  if (status === 'Approved') return 'অ্যাপ্রুভড';
  if (status === 'Rejected') return 'রিজেক্টেড';
  return 'পেন্ডিং';
};

export function RechargeView({
  balance,
  depositMethods = DEFAULT_DEPOSIT_METHODS,
  depositRequests = [],
  minDeposit = 450,
  onBack,
  onHistory,
  onDeposit,
}: RechargeViewProps) {
  const activeMethods = depositMethods.filter((m) => m.enabled);
  const fallbackMethods = activeMethods.length > 0 ? activeMethods : DEFAULT_DEPOSIT_METHODS;

  const [selectedAmount, setSelectedAmount] = useState<string>('');
  const [selectedMethodId, setSelectedMethodId] = useState<string>(fallbackMethods[0].id);
  const [step, setStep] = useState<'form' | 'loading' | 'checkout' | 'done'>('form');
  const [countdown, setCountdown] = useState(900); // 15:00
  const [orderId, setOrderId] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedAmount, setSubmittedAmount] = useState(0);

  const selectedMethod =
    fallbackMethods.find((m) => m.id === selectedMethodId) || fallbackMethods[0];
  const isNagad = selectedMethod.name.toLowerCase().includes('nagad');
  const walletLogo = getWalletLogo(selectedMethod.name);

  const brandBg = isNagad
    ? 'bg-gradient-to-r from-[#E31E24] via-[#F25C19] to-[#F7941D]'
    : 'bg-gradient-to-r from-[#C8105F] via-[#E2136E] to-[#F12D82]';
  const brandSolid = isNagad ? 'bg-[#F25C19] hover:bg-[#DC4F10]' : 'bg-[#E2136E] hover:bg-[#C8105F]';
  const brandText = isNagad ? 'text-[#E31E24]' : 'text-[#E2136E]';
  const brandSoft = isNagad ? 'bg-[#FFF6EE] border-[#FAD7B7]' : 'bg-[#FDF1F6] border-[#F6C8DD]';

  useEffect(() => {
    if (step !== 'checkout') return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const formatTk = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCopyText = async (value: string, target: 'number' | 'amount') => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore sandbox clipboard block
    }
    if (target === 'number') {
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 1800);
    } else {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 1800);
    }
  };

  const handleProceedToGateway = () => {
    const parsed = Number(selectedAmount);
    if (!parsed || Number.isNaN(parsed) || parsed < minDeposit) {
      setError(`সর্বনিম্ন ডিপোজিট পরিমাণ ৳${minDeposit.toFixed(2)}`);
      return;
    }
    setError(null);
    setOrderId(`GP${Date.now().toString().slice(-8)}`);
    setStep('loading');
    setCountdown(900);

    // GoPay-style 3-second loading overlay
    window.setTimeout(() => {
      setStep('checkout');
    }, 3000);
  };

  const handleSubmitPayment = () => {
    const parsed = Number(selectedAmount);
    if (!trxId.trim() || trxId.trim().length < 4) {
      setError('সঠিক Transaction ID (TrxID) লিখুন');
      return;
    }
    setError(null);
    onDeposit(parsed, selectedMethod.name, trxId.trim());
    setSubmittedAmount(parsed);
    setStep('done');
    setTrxId('');
    setSelectedAmount('');
  };

  // Real GoPay-style bKash / Nagad Checkout Page
  if (step === 'checkout') {
    const numericAmount = Number(selectedAmount) || 0;
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#F2F4F8] pb-28 md:pb-12">
        {/* Authentic GoPay Brand Top Bar */}
        <div className={`${brandBg} text-white px-4 pt-4 pb-12 shadow-md`}>
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('form');
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-[13px] font-semibold text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>বাতিল</span>
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[12.5px] font-bold tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(countdown)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 bg-white rounded-[16px] px-4 py-3 text-slate-900 shadow-lg">
              <div className="flex items-center gap-3 min-w-0">
                {walletLogo ? (
                  <img
                    src={walletLogo}
                    alt={`${selectedMethod.name} logo`}
                    className="w-12 h-12 rounded-[12px] object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                  />
                ) : (
                  <div className={`w-12 h-12 rounded-[12px] ${brandBg} text-white font-extrabold flex items-center justify-center shrink-0`}>
                    {selectedMethod.name.slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[16px] font-extrabold text-slate-900 truncate">
                      {selectedMethod.name}
                    </span>
                    <span className="text-[10.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      GoPay
                    </span>
                  </div>
                  <div className="text-[12px] text-slate-500 tabular-nums truncate">
                    অর্ডার আইডি: {orderId}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-[11px] font-medium text-slate-400">প্রদেয় টাকা</div>
                <div className={`text-[18px] font-extrabold tabular-nums ${brandText}`}>
                  ৳{formatTk(numericAmount)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main GoPay Checkout Card */}
        <div className="px-4 -mt-7 max-w-md mx-auto space-y-3.5">
          {/* Amount & Recipient Number Card */}
          <div className="bg-white rounded-[20px] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] border border-slate-100 space-y-4">
            {/* Step 1: Payable Amount */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-200">
              <div>
                <div className="text-[12px] font-medium text-slate-500">সঠিক পরিমাণ পাঠান</div>
                <div className={`text-[24px] font-extrabold tabular-nums leading-tight ${brandText}`}>
                  ৳{formatTk(numericAmount)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyText(numericAmount.toFixed(0), 'amount')}
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-semibold cursor-pointer shrink-0"
              >
                {copiedAmount ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAmount ? 'কপি হয়েছে' : 'কপি'}</span>
              </button>
            </div>

            {/* Step 2: Copy Wallet Number */}
            <div>
              <div className="flex items-center gap-2 text-[13.5px] font-bold text-slate-800 mb-2">
                <span className={`w-5 h-5 rounded-full ${brandSolid} text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums`}>
                  1
                </span>
                <span>এই {selectedMethod.name} নম্বরে সেন্ড মানি করুন</span>
              </div>

              <div className={`rounded-[14px] border ${brandSoft} p-3.5 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {selectedMethod.name} পার্সোনাল / এজেন্ট নম্বর
                  </div>
                  <div className={`mt-0.5 text-[20px] font-extrabold tracking-wide tabular-nums ${brandText} break-all`}>
                    {selectedMethod.number}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyText(selectedMethod.number, 'number')}
                  className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-[10px] ${brandSolid} text-white text-[13px] font-bold cursor-pointer shrink-0 shadow-sm`}
                >
                  {copiedNumber ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedNumber ? 'কপি হয়েছে' : 'কপি'}</span>
                </button>
              </div>
            </div>

            {/* Short Instructions */}
            <div className="rounded-[12px] bg-[#F8FAFC] px-3.5 py-3 text-[12.5px] text-slate-600 space-y-1.5 leading-relaxed">
              <div className="flex gap-2">
                <span className="font-bold text-slate-800 tabular-nums">•</span>
                <span>আপনার <strong>{selectedMethod.name}</strong> অ্যাপ খুলে <strong>Send Money</strong> সিলেক্ট করুন।</span>
              </div>
              <div className="flex gap-2">
                <span className="font-bold text-slate-800 tabular-nums">•</span>
                <span>উপরের নম্বরে ঠিক <strong className="tabular-nums">৳{formatTk(numericAmount)}</strong> পাঠান।</span>
              </div>
              <div className="flex gap-2">
                <span className="font-bold text-slate-800 tabular-nums">•</span>
                <span>পেমেন্ট সফল হলে প্রাপ্ত <strong>Transaction ID (TrxID)</strong> নিচে বসান।</span>
              </div>
            </div>
          </div>

          {/* Step 3: TrxID Input & Submit Card */}
          <div className="bg-white rounded-[20px] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] border border-slate-100 space-y-3.5">
            <div className="flex items-center gap-2 text-[13.5px] font-bold text-slate-800">
              <span className={`w-5 h-5 rounded-full ${brandSolid} text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums`}>
                2
              </span>
              <span>Transaction ID (TrxID) দিন</span>
            </div>

            <input
              type="text"
              value={trxId}
              onChange={(e) => {
                setTrxId(e.target.value);
                setError(null);
              }}
              placeholder="উদাহরণ: 9AB7C6D5E4"
              className={`w-full h-12 rounded-[12px] bg-[#F4F6FA] border-2 border-slate-200/80 px-4 text-[15px] font-semibold tracking-wider text-slate-900 placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal outline-none uppercase tabular-nums ${
                isNagad ? 'focus:border-[#F25C19]' : 'focus:border-[#E2136E]'
              }`}
            />

            {error && (
              <div className="text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitPayment}
              className={`w-full h-12 rounded-[12px] ${brandSolid} active:scale-[0.99] text-white text-[15.5px] font-bold shadow-md cursor-pointer transition-all`}
            >
              পেমেন্ট নিশ্চিত করুন
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-slate-400 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>GoPay নিরাপদ পেমেন্ট গেটওয়ে · ট্রানজেকশন যাচাইকৃত</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Submitted Confirmation Screen
  if (step === 'done') {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#F4F7FC] px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-sm bg-white rounded-[24px] p-7 text-center shadow-card-soft space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#14B473] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-[20px] font-bold text-slate-900">পেমেন্ট জমা হয়েছে</h1>
          <p className="text-[14px] text-slate-500 leading-relaxed">
            আপনার <strong>{selectedMethod.name}</strong> ডিপোজিট রিকোয়েস্ট{' '}
            <strong className="tabular-nums">৳{formatTk(submittedAmount)}</strong> অ্যাপ্রুভালের জন্য অ্যাডমিন প্যানেলে পাঠানো হয়েছে।
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onHistory}
              className="h-11 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              ডিপোজিট হিস্টোরি
            </button>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
            >
              সম্পন্ন
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-68px)] pb-28 md:pb-12 bg-[#F4F7FC]">
      {/* Top Bar */}
      <div className="sticky top-0 md:static z-30 bg-white md:bg-transparent border-b border-slate-100 md:border-none h-14 px-4 md:px-0 flex items-center justify-between md:mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ফিরে যান</span>
        </button>

        <h1 className="text-[18px] font-bold text-slate-900">ডিপোজিট</h1>

        <button
          type="button"
          onClick={onHistory}
          className="text-[14px] font-semibold text-[#246BFD] hover:text-[#1A58DB] transition-colors cursor-pointer whitespace-nowrap"
        >
          হিস্টোরি
        </button>
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-xl mx-auto space-y-4">
        {/* Main white rounded card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          {/* Elevated My Balance card */}
          <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] py-6 px-4 text-center mb-5 border border-slate-100/80">
            <div className="text-[14px] font-medium text-slate-400">আমার ব্যালেন্স</div>
            <div className="mt-1.5 text-[28px] font-bold text-[#2563EB] tabular-nums leading-tight">
              ৳{formatTk(balance)}
            </div>
          </div>

          {/* 3x3 preset amount grid */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {RECHARGE_AMOUNTS.map((amt) => {
              const isSelected = Number(selectedAmount) === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(amt.toString());
                    setError(null);
                  }}
                  className={`h-11 rounded-[10px] border text-[13.5px] font-semibold tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                      : 'bg-[#F8FAFC] border-slate-200/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  ৳{amt.toFixed(0)}
                </button>
              );
            })}
          </div>

          {/* Minimum amount input */}
          <div className="mb-4">
            <input
              type="number"
              min={minDeposit}
              step="1"
              value={selectedAmount}
              onChange={(e) => {
                setSelectedAmount(e.target.value);
                setError(null);
              }}
              placeholder={`সর্বনিম্ন পরিমাণ: ৳${minDeposit.toFixed(0)}`}
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#246BFD]/30 transition-all tabular-nums"
            />
          </div>

          {/* bKash & Nagad Method Selector with user-provided logos */}
          <div className="mb-5">
            <div className="text-[13px] font-semibold text-slate-600 mb-2">
              পেমেন্ট মাধ্যম নির্বাচন করুন (GoPay)
            </div>
            <div className="grid grid-cols-2 gap-3">
              {fallbackMethods.map((pm) => {
                const isActive = selectedMethod.id === pm.id;
                const nagad = pm.name.toLowerCase().includes('nagad');
                const logo = getWalletLogo(pm.name);
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setSelectedMethodId(pm.id)}
                    className={`h-16 rounded-[14px] border-2 px-3 flex items-center justify-center gap-2.5 font-bold text-[15px] transition-all cursor-pointer ${
                      isActive
                        ? nagad
                          ? 'border-[#F25C19] bg-[#FFF6EE] text-[#E31E24] shadow-sm'
                          : 'border-[#E2136E] bg-[#FDF1F6] text-[#E2136E] shadow-sm'
                        : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {logo ? (
                      <img
                        src={logo}
                        alt={`${pm.name} logo`}
                        className="w-10 h-10 rounded-[10px] object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                      />
                    ) : (
                      <span
                        className={`w-9 h-9 rounded-[10px] text-white text-[13px] font-extrabold flex items-center justify-center ${
                          nagad ? 'bg-[#F25C19]' : 'bg-[#E2136E]'
                        }`}
                      >
                        {pm.name.slice(0, 1)}
                      </span>
                    )}
                    <span className="truncate">{pm.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="mb-3.5 text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
              {error}
            </div>
          )}

          {/* Recharge Now -> GoPay 3s Loader -> Payment Page */}
          <button
            type="button"
            onClick={handleProceedToGateway}
            className={`w-full h-[48px] rounded-[12px] ${brandSolid} active:scale-[0.99] text-white text-[15.5px] font-bold transition-all shadow-md cursor-pointer`}
          >
            এখনই ডিপোজিট করুন ({selectedMethod.name})
          </button>
        </div>

        {/* Recharge Notes card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-bold text-slate-900 mb-3">ডিপোজিট নিয়মাবলী</h2>
          <ul className="space-y-2 text-[13.5px] text-slate-500 leading-relaxed">
            <li>1. সর্বনিম্ন ডিপোজিট পরিমাণ <strong className="tabular-nums text-slate-700">৳{minDeposit.toFixed(0)}</strong>।</li>
            <li>2. bKash অথবা Nagad সিলেক্ট করে GoPay পেমেন্ট পেজে যান।</li>
            <li>3. শুধুমাত্র Transaction ID (TrxID) দিয়ে সাবমিট করলেই রিকোয়েস্ট অ্যাডমিন প্যানেলে যাবে।</li>
            <li>4. সব ডিপোজিটের রেকর্ড ডিপোজিট হিস্টোরি পেজে দেখতে পারবেন।</li>
          </ul>
        </div>

        {/* Upward-scrolling Recent Deposits list */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-slate-900">সাম্প্রতিক ডিপোজিট</h2>
            <button
              type="button"
              onClick={onHistory}
              className="text-[12.5px] font-semibold text-[#246BFD] cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>
          {depositRequests.length === 0 ? (
            <p className="text-[13.5px] text-slate-400 text-center py-4">
              এখনো কোনো ডিপোজিট রেকর্ড নেই।
            </p>
          ) : (
            <div className="ticker-container relative h-44 overflow-hidden">
              <div className={depositRequests.length >= 3 ? 'animate-ticker-up' : ''}>
                {(depositRequests.length >= 3
                  ? [...depositRequests, ...depositRequests]
                  : depositRequests
                ).map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-none text-[13.5px]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate tabular-nums">
                        {maskPhone(item.userPhone)}
                      </div>
                      <div className="text-[11.5px] text-slate-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span>{item.method}</span>
                        <span>·</span>
                        <span
                          className={`font-semibold ${
                            item.status === 'Approved'
                              ? 'text-emerald-600'
                              : item.status === 'Rejected'
                                ? 'text-rose-600'
                                : 'text-amber-600'
                          }`}
                        >
                          {getStatusLabel(item.status)}
                        </span>
                        {item.createdAt && <span className="tabular-nums">· {item.createdAt}</span>}
                      </div>
                    </div>
                    <span className="font-bold text-[#14B473] tabular-nums shrink-0">
                      +৳{item.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3-second dimmed loading overlay with 3 animated white dots */}
      {step === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          aria-label="পেমেন্ট পেজ লোড হচ্ছে"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center"
        >
          <div className="flex items-center gap-3.5">
            <span
              className="w-4 h-4 rounded-full bg-white animate-loader-dot"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="w-5 h-5 rounded-full bg-white animate-loader-dot"
              style={{ animationDelay: '180ms' }}
            />
            <span
              className="w-5 h-5 rounded-full bg-white animate-loader-dot"
              style={{ animationDelay: '360ms' }}
            />
          </div>
          <span className="sr-only">পেমেন্ট পেজ লোড হচ্ছে...</span>
        </div>
      )}
    </div>
  );
}
