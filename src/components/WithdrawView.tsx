import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../data/plans';
import { getWalletLogo } from './RechargeView';
import type { BankCard, WithdrawRequest } from '../types';

interface WithdrawViewProps {
  balance: number;
  hasApprovedDeposit: boolean;
  bankCard?: BankCard;
  withdrawRequests?: WithdrawRequest[];
  minWithdraw?: number;
  onBack: () => void;
  onGoDeposit: () => void;
  onHistory: () => void;
  onSaveBankCard: (card: BankCard) => void;
  onWithdraw: (amount: number, method: string, account: string) => boolean;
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

export function WithdrawView({
  balance,
  hasApprovedDeposit,
  bankCard,
  withdrawRequests = [],
  minWithdraw = 10,
  onBack,
  onGoDeposit,
  onHistory,
  onSaveBankCard,
  onWithdraw,
}: WithdrawViewProps) {
  const [amount, setAmount] = useState('');
  const [editingCard, setEditingCard] = useState(!bankCard);
  const [cardMethod, setCardMethod] = useState(bankCard?.method || PAYMENT_METHODS[0]);
  const [cardName, setCardName] = useState(bankCard?.accountName || '');
  const [cardNumber, setCardNumber] = useState(bankCard?.accountNumber || '');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSaveCard = () => {
    if (!cardName.trim()) {
      setError('অ্যাকাউন্ট হোল্ডারের নাম লিখুন।');
      return;
    }
    if (!cardNumber.trim() || cardNumber.replace(/\D/g, '').length < 8) {
      setError('সঠিক bKash / Nagad / ব্যাংক নম্বর লিখুন।');
      return;
    }
    onSaveBankCard({
      method: cardMethod,
      accountName: cardName.trim(),
      accountNumber: cardNumber.trim(),
    });
    setEditingCard(false);
    setError(null);
    setSuccess('ব্যাংক কার্ড সফলভাবে সেভ হয়েছে!');
  };

  const handleSubmit = () => {
    if (!hasApprovedDeposit) {
      setError('উইথড্র করার আগে অন্তত 1 বার ডিপোজিট সম্পন্ন করতে হবে।');
      setSuccess(null);
      return;
    }
    if (!bankCard) {
      setError('প্রথমে আপনার ব্যাংক কার্ড সেটআপ করুন।');
      setEditingCard(true);
      setSuccess(null);
      return;
    }
    const parsed = Number(amount);
    if (!parsed || parsed < minWithdraw) {
      setError(`সর্বনিম্ন উইথড্র পরিমাণ ৳${minWithdraw.toFixed(2)}`);
      setSuccess(null);
      return;
    }
    if (parsed > balance) {
      setError('আপনার ব্যালেন্স পর্যাপ্ত নয়।');
      setSuccess(null);
      return;
    }
    const ok = onWithdraw(parsed, bankCard.method, bankCard.accountNumber);
    if (ok) {
      setError(null);
      setSuccess(
        `${bankCard.method} এ ৳${parsed.toFixed(2)} উইথড্র রিকোয়েস্ট অ্যাডমিন প্যানেলে পাঠানো হয়েছে।`
      );
      setAmount('');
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
          <span>ফিরে যান</span>
        </button>

        <h1 className="text-[18px] font-bold text-slate-900">উইথড্র</h1>

        <button
          type="button"
          onClick={onHistory}
          className="text-[14px] font-semibold text-[#246BFD] hover:text-[#1A58DB] cursor-pointer whitespace-nowrap"
        >
          হিস্টোরি
        </button>
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-xl mx-auto space-y-4">
        {/* Deposit required banner */}
        {!hasApprovedDeposit && (
          <div className="bg-amber-50 border border-amber-200 rounded-[18px] p-4 flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-bold text-amber-900">
                উইথড্র করার আগে ডিপোজিট করুন
              </div>
              <p className="text-[12.5px] text-amber-800 mt-0.5">
                টাকা উত্তোলনের আগে আপনাকে অন্তত 1 বার অ্যাপ্রুভড ডিপোজিট সম্পন্ন করতে হবে।
              </p>
              <button
                type="button"
                onClick={onGoDeposit}
                className="mt-2.5 px-4 h-9 rounded-[10px] bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-semibold cursor-pointer"
              >
                ডিপোজিটে যান
              </button>
            </div>
          </div>
        )}

        {/* Bank Card Setup / Summary Card */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#246BFD]" />
              <h2 className="text-[16px] font-bold text-slate-900">ব্যাংক কার্ড সেটআপ</h2>
            </div>
            {bankCard && !editingCard && (
              <button
                type="button"
                onClick={() => setEditingCard(true)}
                className="text-[13px] font-semibold text-[#246BFD] cursor-pointer"
              >
                পরিবর্তন
              </button>
            )}
          </div>

          {!editingCard && bankCard ? (
            <div className="rounded-[14px] bg-[#EFF6FF] p-4 text-[13.5px] flex items-center gap-3">
              {getWalletLogo(bankCard.method) && (
                <img
                  src={getWalletLogo(bankCard.method)!}
                  alt={bankCard.method}
                  className="w-11 h-11 rounded-[10px] object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                />
              )}
              <div className="space-y-0.5 min-w-0">
                <div className="font-bold text-[#1E56C5]">{bankCard.method}</div>
                <div className="text-slate-800 font-semibold truncate">{bankCard.accountName}</div>
                <div className="text-slate-600 tabular-nums">{bankCard.accountNumber}</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  পেমেন্ট মাধ্যম
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['bKash', 'Nagad', 'Bank'].map((m) => {
                    const logo = getWalletLogo(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setCardMethod(m)}
                        className={`h-12 rounded-[10px] border text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          cardMethod === m
                            ? 'border-[#246BFD] bg-[#EFF6FF] text-[#246BFD]'
                            : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
                        }`}
                      >
                        {logo && (
                          <img
                            src={logo}
                            alt={m}
                            className="w-6 h-6 rounded-[6px] object-contain bg-white shrink-0"
                          />
                        )}
                        <span>{m === 'Bank' ? 'ব্যাংক' : m}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  অ্যাকাউন্ট হোল্ডারের নাম
                </label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="আপনার পুরো নাম লিখুন"
                  className="w-full h-11 rounded-[10px] bg-[#F3F6FA] px-4 text-[14px] outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  {cardMethod === 'Bank' ? 'ব্যাংক' : cardMethod} নম্বর / অ্যাকাউন্ট
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full h-11 rounded-[10px] bg-[#F3F6FA] px-4 text-[14px] outline-none tabular-nums"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveCard}
                className="w-full h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[14px] font-semibold cursor-pointer"
              >
                ব্যাংক কার্ড সেভ করুন
              </button>
            </div>
          )}
        </div>

        {/* Withdrawal Form */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-4">
          <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] py-6 px-4 text-center border border-slate-100/80">
            <div className="text-[14px] font-medium text-slate-400">উত্তোলনযোগ্য ব্যালেন্স</div>
            <div className="mt-1.5 text-[28px] font-bold text-[#14B473] tabular-nums leading-tight">
              ৳{balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1.5">টাকার পরিমাণ (৳)</label>
            <input
              type="number"
              min={minWithdraw}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError(null);
              }}
              placeholder={`সর্বনিম্ন: ৳${minWithdraw.toFixed(2)}`}
              className="w-full h-12 rounded-[10px] bg-[#F3F6FA] px-4 text-[14.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#14B473]/30 tabular-nums"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-[10px]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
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
            className={`w-full h-[48px] rounded-[10px] text-white text-[15.5px] font-semibold transition-all shadow-btn-green cursor-pointer ${
              hasApprovedDeposit && bankCard
                ? 'bg-[#14B473] hover:bg-[#109D63] active:scale-[0.99]'
                : 'bg-slate-300 text-slate-600 shadow-none'
            }`}
          >
            এখনই উইথড্র করুন
          </button>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <h2 className="text-[16px] font-bold text-slate-900 mb-2.5">উইথড্র নিয়মাবলী</h2>
          <ul className="space-y-1.5 text-[13.5px] text-slate-500 leading-relaxed">
            <li>1. সর্বনিম্ন উইথড্র পরিমাণ <strong className="tabular-nums text-slate-700">৳{minWithdraw.toFixed(2)}</strong>।</li>
            <li>2. উইথড্র করার আগে ডিপোজিট এবং ব্যাংক কার্ড সেটআপ করা বাধ্যতামূলক।</li>
            <li>3. সব উইথড্র রিকোয়েস্ট অ্যাডমিন প্যানেল থেকে যাচাই করে পাঠানো হয়।</li>
          </ul>
        </div>

        {/* Upward-scrolling Recent Withdrawals list */}
        <div className="bg-white rounded-[20px] p-5 shadow-card-soft">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-slate-900">সাম্প্রতিক উইথড্র</h2>
            <button
              type="button"
              onClick={onHistory}
              className="text-[12.5px] font-semibold text-[#246BFD] cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>
          {withdrawRequests.length === 0 ? (
            <p className="text-[13.5px] text-slate-400 text-center py-4">
              এখনো কোনো উইথড্র রেকর্ড নেই।
            </p>
          ) : (
            <div className="ticker-container relative h-44 overflow-hidden">
              <div className={withdrawRequests.length >= 3 ? 'animate-ticker-up' : ''}>
                {(withdrawRequests.length >= 3
                  ? [...withdrawRequests, ...withdrawRequests]
                  : withdrawRequests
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
                    <span className="font-bold text-[#246BFD] tabular-nums shrink-0">
                      ৳{item.amount.toFixed(2)}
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
