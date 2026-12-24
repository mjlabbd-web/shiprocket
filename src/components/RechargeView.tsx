import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronDown } from 'lucide-react';
import { PAYMENT_METHODS, RECHARGE_AMOUNTS } from '../data/plans';

interface RechargeViewProps {
  balance: number;
  onBack: () => void;
  onHistory: () => void;
  onDeposit: (amount: number, method: string) => void;
}

export function RechargeView({ balance, onBack, onHistory, onDeposit }: RechargeViewProps) {
  const [selectedAmount, setSelectedAmount] = useState<string>('');
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleRecharge = () => {
    const parsed = Number(selectedAmount);
    if (!parsed || Number.isNaN(parsed) || parsed < 300) {
      setError('Minimum recharge amount is $300.00.');
      setSuccessMessage(null);
      return;
    }
    setError(null);
    onDeposit(parsed, method);
    setSuccessMessage(`Demo balance credited with $${formatUsd(parsed)} via ${method}.`);
    setSelectedAmount('');
  };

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
        {/* Main white rounded card matching screenshot */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          {/* Elevated My Balance card */}
          <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] py-6 px-4 text-center mb-5 border border-slate-100/80">
            <div className="text-[14px] font-medium text-slate-400">My Balance</div>
            <div className="mt-1.5 text-[28px] font-bold text-[#2563EB] tabular-nums leading-tight">
              ${formatUsd(balance)}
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
                    setSuccessMessage(null);
                  }}
                  className={`h-11 rounded-[10px] border text-[13.5px] font-medium tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB] font-semibold'
                      : 'bg-[#F8FAFC] border-slate-200/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  ${amt.toFixed(2)}
                </button>
              );
            })}
          </div>

          {/* Minimum amount input */}
          <div className="mb-3.5">
            <input
              type="number"
              min="300"
              step="1"
              value={selectedAmount}
              onChange={(e) => {
                setSelectedAmount(e.target.value);
                setError(null);
                setSuccessMessage(null);
              }}
              placeholder="Minimum: $300.00"
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#246BFD]/30 transition-all tabular-nums"
            />
          </div>

          {/* Payment method dropdown */}
          <div className="relative mb-5">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              aria-label="Select payment method"
              className="w-full h-12 appearance-none rounded-[10px] bg-[#F3F6FA] px-4 pr-10 text-[14.5px] font-medium text-slate-800 outline-none focus:ring-2 focus:ring-[#246BFD]/30 cursor-pointer"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>

          {error && (
            <div className="mb-3.5 text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mb-3.5 flex items-center gap-2 text-[13px] font-medium text-emerald-700 bg-emerald-50 px-3.5 py-2.5 rounded-[10px]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Recharge Now button */}
          <button
            type="button"
            onClick={handleRecharge}
            className="w-full h-[48px] rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] active:scale-[0.99] text-white text-[15.5px] font-semibold transition-all shadow-[0_8px_18px_rgba(36,107,253,0.28)] cursor-pointer"
          >
            Recharge Now
          </button>
        </div>

        {/* Recharge Notes card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-semibold text-slate-900 mb-3">Recharge Notes</h2>
          <ul className="space-y-2 text-[13.5px] text-slate-500 leading-relaxed">
            <li>1. The minimum recharge amount is $300.00.</li>
            <li>2. Choose your preferred network option before confirming.</li>
            <li>3. This interactive web preview runs in demo mode — no real funds are charged or transferred.</li>
            <li>4. All recharge entries appear instantly in your transaction history.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
