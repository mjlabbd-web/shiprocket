import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronDown } from 'lucide-react';
import { PAYMENT_METHODS } from '../data/plans';

interface WithdrawViewProps {
  balance: number;
  onBack: () => void;
  onHistory: () => void;
  onWithdraw: (amount: number, method: string) => boolean;
}

export function WithdrawView({ balance, onBack, onHistory, onWithdraw }: WithdrawViewProps) {
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = () => {
    const parsed = Number(amount);
    if (!parsed || parsed < 10) {
      setError('Minimum withdrawal amount is $10.00.');
      setSuccess(null);
      return;
    }
    if (parsed > balance) {
      setError('Withdrawal amount exceeds your available balance.');
      setSuccess(null);
      return;
    }
    if (!address.trim()) {
      setError('Please enter your destination wallet or account.');
      setSuccess(null);
      return;
    }
    const ok = onWithdraw(parsed, method);
    if (ok) {
      setError(null);
      setSuccess(`Demo withdrawal request for $${parsed.toFixed(2)} submitted via ${method}.`);
      setAmount('');
      setAddress('');
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] pb-28 md:pb-12 bg-[#F4F7FC]">
      <div className="sticky top-0 md:static z-30 bg-white md:bg-transparent border-b border-slate-100 md:border-none h-14 px-4 md:px-0 flex items-center justify-between md:mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="text-[18px] font-semibold text-slate-900">Withdraw</h1>

        <button
          type="button"
          onClick={onHistory}
          className="text-[15px] font-medium text-slate-800 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
        >
          History
        </button>
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-xl mx-auto space-y-4">
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-4">
          <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] py-6 px-4 text-center border border-slate-100/80">
            <div className="text-[14px] font-medium text-slate-400">Available Balance</div>
            <div className="mt-1.5 text-[28px] font-bold text-[#14B473] tabular-nums leading-tight">
              ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1.5">Amount</label>
            <input
              type="number"
              min="10"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError(null);
              }}
              placeholder="Minimum: $10.00"
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#14B473]/30 tabular-nums"
            />
          </div>

          <div className="relative">
            <label className="block text-[13px] font-medium text-slate-500 mb-1.5">Network / Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full h-12 appearance-none rounded-[10px] bg-[#F3F6FA] px-4 pr-10 text-[14.5px] font-medium text-slate-800 outline-none cursor-pointer"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 bottom-4 w-4 h-4 text-slate-400" />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1.5">
              Wallet Address / Account
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setError(null);
              }}
              placeholder="Enter demo wallet or mobile number"
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#14B473]/30"
            />
          </div>

          {error && (
            <div className="text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-[13px] font-medium text-emerald-700 bg-emerald-50 px-3.5 py-2.5 rounded-[10px]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full h-[48px] rounded-[10px] bg-[#14B473] hover:bg-[#109D63] active:scale-[0.99] text-white text-[15.5px] font-semibold transition-all shadow-btn-green cursor-pointer"
          >
            Withdraw Now
          </button>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-semibold text-slate-900 mb-2.5">Withdrawal Notes</h2>
          <ul className="space-y-1.5 text-[13.5px] text-slate-500 leading-relaxed">
            <li>1. Minimum demo withdrawal amount is $10.00.</li>
            <li>2. Verify your account details before submitting.</li>
            <li>3. All actions are simulated locally for UI preview purposes.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
