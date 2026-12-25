import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PlanTimerCard } from './PlanTimerCard';
import { getPlanImage, INVESTMENT_PLANS } from '../data/plans';
import type { ActiveInvestment, InvestmentPlan } from '../types';

interface InvestViewProps {
  balance: number;
  plans?: InvestmentPlan[];
  activeInvestments?: ActiveInvestment[];
  onInvest: (plan: InvestmentPlan) => boolean;
  onGoRecharge: () => void;
  onViewActive: () => void;
  onSyncNow?: () => void;
}

export function InvestView({
  balance,
  plans = INVESTMENT_PLANS,
  activeInvestments = [],
  onInvest,
  onGoRecharge,
  onViewActive,
  onSyncNow,
}: InvestViewProps) {
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleConfirmInvest = () => {
    if (!selectedPlan) return;
    const ok = onInvest(selectedPlan);
    if (ok) {
      setFeedback({
        type: 'ok',
        text: `Successfully activated ${selectedPlan.vip} · ${selectedPlan.name}.`,
      });
      setSelectedPlan(null);
    } else {
      setFeedback({
        type: 'err',
        text: `Insufficient balance for ${selectedPlan.name} (৳${selectedPlan.price.toFixed(2)}). Please recharge first.`,
      });
    }
  };

  return (
    <div className="pb-28 md:pb-12 pt-5 md:pt-2 px-4 md:px-0">
      {/* Header row with blue vertical bar exactly matching screenshot */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <span className="w-[4px] h-5 rounded-full bg-[#246BFD]" />
          <h1 className="text-[19px] font-semibold text-[#1E60D5]">Investment Plans</h1>
        </div>
        <button
          type="button"
          onClick={onViewActive}
          className="text-[13px] font-semibold text-[#246BFD] hover:text-[#1A58DB] transition-colors cursor-pointer whitespace-nowrap"
        >
          Active Plans
        </button>
      </div>

      {feedback && (
        <div
          className={`mb-4 flex items-center justify-between gap-3 rounded-[14px] px-4 py-3 text-[13.5px] font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Plan cards matching screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className="relative bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col justify-between"
          >
            {/* Corner VIP ribbon badge */}
            <div className="absolute top-0 right-0 z-10 bg-gradient-to-r from-[#22B8CF] to-[#2B82F6] text-white text-[12px] font-bold px-4 py-1.5 rounded-bl-[14px] tracking-wide">
              {plan.vip}
            </div>

            <div>
              {/* Real Ship / Airplane photo banner */}
              <div className="relative h-40 -mx-5 -mt-5 mb-4 overflow-hidden bg-[#0A2D7C]">
                <img
                  src={plan.image || getPlanImage(plan.id, plan.vip)}
                  alt={`${plan.name} cargo fleet`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <h2 className="text-[17px] font-bold leading-snug drop-shadow truncate">
                    {plan.name}
                  </h2>
                  <span className="text-[18px] font-extrabold tabular-nums drop-shadow shrink-0">
                    ৳{plan.price.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Metrics inner box */}
              <div className="mt-4 rounded-[12px] bg-[#F6F8FC] px-4 py-3.5 space-y-2.5 text-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 font-medium">Daily Income</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ৳{plan.dailyIncome.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 font-medium">Total Revenue</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ৳{plan.totalRevenue.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 font-medium">Cycle</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {plan.cycleDays} Days
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFeedback(null);
                setSelectedPlan(plan);
              }}
              className="mt-4 w-full h-[46px] rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] active:scale-[0.99] text-white text-[15px] font-semibold transition-all shadow-[0_6px_16px_rgba(36,107,253,0.25)] cursor-pointer"
            >
              Invest Now
            </button>

            {(() => {
              const activeInv =
                activeInvestments.find((inv) => inv.planId === plan.id && inv.daysElapsed < inv.cycleDays) ||
                activeInvestments.find((inv) => inv.planId === plan.id);
              return activeInv ? (
                <PlanTimerCard investment={activeInv} onCycleComplete={onSyncNow} />
              ) : null;
            })()}
          </article>
        ))}
      </div>

      {/* Confirm Investment Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-[24px] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-slate-900">
                Confirm Plan · {selectedPlan.vip}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[14px] bg-[#F6F8FC] p-4 space-y-2.5 text-[14px] mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Plan Name</span>
                <span className="font-semibold text-slate-900">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Plan Cost</span>
                <span className="font-bold text-[#246BFD] tabular-nums">
                  ৳{selectedPlan.price.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Daily Income</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ৳{selectedPlan.dailyIncome.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Your Balance</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ৳{balance.toFixed(2)}
                </span>
              </div>
            </div>

            {balance < selectedPlan.price ? (
              <div className="space-y-2.5">
                <p className="text-[13px] text-rose-600 font-medium text-center">
                  Insufficient balance. Recharge at least ৳{(selectedPlan.price - balance).toFixed(2)} more.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(null);
                    onGoRecharge();
                  }}
                  className="w-full h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
                >
                  Go to Recharge
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="h-11 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInvest}
                  className="h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
