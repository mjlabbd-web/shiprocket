import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { DEFAULT_DEPOSIT_METHODS, RECHARGE_AMOUNTS } from '../data/plans';
import type { DepositMethodConfig, DepositRequest } from '../types';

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

export function RechargeView({
  balance,
  depositMethods = DEFAULT_DEPOSIT_METHODS,
  depositRequests = [],
  minDeposit = 300,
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
  const [trxId, setTrxId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedAmount, setSubmittedAmount] = useState(0);

  const selectedMethod =
    fallbackMethods.find((m) => m.id === selectedMethodId) || fallbackMethods[0];
  const isNagad = selectedMethod.name.toLowerCase().includes('nagad');
  const brandBg = isNagad ? 'bg-[#F7941D]' : 'bg-[#E2136E]';
  const brandText = isNagad ? 'text-[#F7941D]' : 'text-[#E2136E]';
  const brandRing = isNagad ? 'border-[#F7941D]' : 'border-[#E2136E]';
  const brandSoft = isNagad ? 'bg-[#FFF5E8]' : 'bg-[#FDF0F6]';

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

  const handleCopyNumber = async () => {
    if (!selectedMethod.number) return;
    try {
      await navigator.clipboard.writeText(selectedMethod.number);
    } catch {
      // ignore sandbox clipboard block
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleProceedToGateway = () => {
    const parsed = Number(selectedAmount);
    if (!parsed || Number.isNaN(parsed) || parsed < minDeposit) {
      setError(`Minimum recharge amount is ৳${minDeposit.toFixed(2)}.`);
      return;
    }
    setError(null);
    setStep('loading');
    setCountdown(900);

    // GoPay-style 3-second secure gateway redirect animation
    window.setTimeout(() => {
      setStep('checkout');
    }, 3000);
  };

  const handleSubmitPayment = () => {
    const parsed = Number(selectedAmount);
    if (!senderNumber.trim() || senderNumber.replace(/\D/g, '').length < 8) {
      setError('Please enter your sender mobile number.');
      return;
    }
    if (!trxId.trim() || trxId.trim().length < 4) {
      setError('Please enter a valid Transaction ID (TrxID).');
      return;
    }
    setError(null);
    onDeposit(parsed, selectedMethod.name, trxId.trim(), senderNumber.trim());
    setSubmittedAmount(parsed);
    setStep('done');
    setTrxId('');
    setSenderNumber('');
    setSelectedAmount('');
  };

  // GoPay-style 3-second Loading Screen
  if (step === 'loading') {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-white flex flex-col items-center justify-center px-6 text-center">
        <div
          className={`w-16 h-16 rounded-[20px] ${brandBg} text-white flex items-center justify-center shadow-lg mb-5`}
        >
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <h1 className="text-[20px] font-bold text-slate-900">
          Connecting to {selectedMethod.name} Gateway
        </h1>
        <p className="mt-2 text-[14px] text-slate-500">
          Preparing your GoPay secure checkout for ৳{formatTk(Number(selectedAmount) || 0)}...
        </p>
        <div className="mt-6 w-56 h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full w-full origin-left ${brandBg} animate-[pulse_1s_ease-in-out_infinite]`} />
        </div>
        <div className="mt-5 inline-flex items-center gap-1.5 text-[12px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-[#14B473]" />
          <span>Please wait 3 seconds</span>
        </div>
      </div>
    );
  }

  // GoPay-style Payment Checkout Page
  if (step === 'checkout') {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#F4F7FC] pb-28 md:pb-12">
        <div className={`${brandBg} text-white px-4 py-4 shadow-md`}>
          <div className="max-w-lg mx-auto flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep('form');
              }}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-white/95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <div className="font-extrabold text-[17px] tracking-tight">
              GoPay · {selectedMethod.name}
            </div>
            <div className="inline-flex items-center gap-1 bg-white/20 rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimer(countdown)}</span>
            </div>
          </div>
        </div>

        <div className="px-4 pt-5 max-w-lg mx-auto space-y-4">
          {/* Amount Summary */}
          <div className="bg-white rounded-[20px] p-5 shadow-card-soft text-center">
            <div className="text-[13px] font-medium text-slate-400">Payable Amount</div>
            <div className={`mt-1 text-[34px] font-extrabold tabular-nums ${brandText}`}>
              ৳{formatTk(Number(selectedAmount) || 0)}
            </div>
            <div className="mt-1 text-[12px] text-slate-500">
              Send Money / Cash Out via <strong>{selectedMethod.name}</strong>
            </div>
          </div>

          {/* Account Number to Pay */}
          <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-3">
            <div className="text-[13px] font-semibold text-slate-700">
              Step 1 · Copy {selectedMethod.name} Number
            </div>
            <div className={`rounded-[14px] ${brandSoft} p-4 flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <div className="text-[11.5px] font-medium text-slate-500">
                  {selectedMethod.label}
                </div>
                <div className={`text-[18px] font-extrabold tabular-nums ${brandText} break-all`}>
                  {selectedMethod.number}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyNumber}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] ${brandBg} text-white text-[13px] font-semibold cursor-pointer shrink-0`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <ul className="text-[12.5px] text-slate-500 space-y-1">
              <li>1. Open your {selectedMethod.name} app and select Send Money.</li>
              <li>2. Send exactly <strong>৳{formatTk(Number(selectedAmount) || 0)}</strong> to the number above.</li>
              <li>3. Copy the Transaction ID (TrxID) and enter it below.</li>
            </ul>
          </div>

          {/* Confirm Form */}
          <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-3.5">
            <div className="text-[13px] font-semibold text-slate-700">
              Step 2 · Verify Payment Details
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-500 mb-1">
                Your {selectedMethod.name} Number
              </label>
              <input
                type="tel"
                value={senderNumber}
                onChange={(e) => {
                  setSenderNumber(e.target.value);
                  setError(null);
                }}
                placeholder="01XXXXXXXXX"
                className="w-full h-11 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 outline-none focus:ring-2 focus:ring-[#246BFD]/30"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-500 mb-1">
                Transaction ID (TrxID)
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => {
                  setTrxId(e.target.value);
                  setError(null);
                }}
                placeholder="Enter TrxID from SMS"
                className="w-full h-11 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 outline-none focus:ring-2 focus:ring-[#246BFD]/30 uppercase"
              />
            </div>

            {error && (
              <div className="text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitPayment}
              className={`w-full h-12 rounded-[12px] ${brandBg} hover:opacity-95 text-white text-[15.5px] font-bold shadow-md cursor-pointer`}
            >
              Confirm Payment
            </button>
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
          <h1 className="text-[20px] font-bold text-slate-900">Payment Submitted</h1>
          <p className="text-[14px] text-slate-500 leading-relaxed">
            Your <strong>{selectedMethod.name}</strong> deposit request of{' '}
            <strong>৳{formatTk(submittedAmount)}</strong> has been sent to the admin panel for approval.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onHistory}
              className="h-11 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-68px)] pb-28 md:pb-12 bg-[#F4F7FC]">
      {/* Exact top bar: ← Back | Recharge | History */}
      <div className="sticky top-0 md:static z-30 bg-white md:bg-transparent border-b border-slate-100 md:border-none h-14 px-4 md:px-0 flex items-center justify-between md:mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="text-[18px] font-semibold text-slate-900">Recharge</h1>

        <button
          type="button"
          onClick={onHistory}
          className="text-[15px] font-medium text-slate-800 hover:text-[#246BFD] transition-colors cursor-pointer whitespace-nowrap"
        >
          History
        </button>
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-xl mx-auto space-y-4">
        {/* Main white rounded card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          {/* Elevated My Balance card */}
          <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] py-6 px-4 text-center mb-5 border border-slate-100/80">
            <div className="text-[14px] font-medium text-slate-400">My Balance</div>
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
                  className={`h-11 rounded-[10px] border text-[13.5px] font-medium tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB] font-semibold'
                      : 'bg-[#F8FAFC] border-slate-200/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  ৳{amt.toFixed(2)}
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
              placeholder={`Minimum: ৳${minDeposit.toFixed(2)}`}
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#246BFD]/30 transition-all tabular-nums"
            />
          </div>

          {/* Separate bKash & Nagad GoPay Method Selector */}
          <div className="mb-5">
            <div className="text-[12.5px] font-semibold text-slate-500 mb-2">
              Select Payment Method (GoPay)
            </div>
            <div className="grid grid-cols-2 gap-3">
              {fallbackMethods.map((pm) => {
                const isActive = selectedMethod.id === pm.id;
                const nagad = pm.name.toLowerCase().includes('nagad');
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setSelectedMethodId(pm.id)}
                    className={`h-14 rounded-[12px] border-2 px-3 flex items-center justify-center gap-2.5 font-bold text-[15px] transition-all cursor-pointer ${
                      isActive
                        ? nagad
                          ? 'border-[#F7941D] bg-[#FFF5E8] text-[#F7941D]'
                          : 'border-[#E2136E] bg-[#FDF0F6] text-[#E2136E]'
                        : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-[8px] text-white text-[12px] font-extrabold flex items-center justify-center ${
                        nagad ? 'bg-[#F7941D]' : 'bg-[#E2136E]'
                      }`}
                    >
                      {pm.name.slice(0, 1)}
                    </span>
                    <span>{pm.name}</span>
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
            className={`w-full h-[48px] rounded-[10px] ${
              isNagad ? brandBg : 'bg-[#246BFD] hover:bg-[#1A58DB]'
            } active:scale-[0.99] text-white text-[15.5px] font-semibold transition-all shadow-[0_8px_18px_rgba(36,107,253,0.28)] cursor-pointer border ${
              isNagad ? brandRing : 'border-transparent'
            }`}
          >
            Recharge Now ({selectedMethod.name})
          </button>
        </div>

        {/* Recharge Notes card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-semibold text-slate-900 mb-3">Recharge Notes</h2>
          <ul className="space-y-2 text-[13.5px] text-slate-500 leading-relaxed">
            <li>1. The minimum recharge amount is ৳{minDeposit.toFixed(2)}.</li>
            <li>2. Select bKash or Nagad to open the GoPay checkout page.</li>
            <li>3. Enter your sender number and TrxID to submit for admin approval.</li>
            <li>4. All recharge entries appear in your history and live panel.</li>
          </ul>
        </div>

        {/* Upward-scrolling Recent Deposits list */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-semibold text-slate-900 mb-3">Recent Deposits</h2>
          {depositRequests.length === 0 ? (
            <p className="text-[13.5px] text-slate-400 text-center py-4">
              No deposit records yet.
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
                      <div className="font-semibold text-slate-800 truncate">
                        {maskPhone(item.userPhone)}
                      </div>
                      <div className="text-[11.5px] text-slate-400">
                        {item.method} · {item.status}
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
    </div>
  );
}
