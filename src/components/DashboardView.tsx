import { useEffect, useState } from 'react';
import {
  ArrowUp,
  Bell,
  Calendar,
  CheckCircle2,
  CreditCard,
  Gift,
  Headphones,
  PhoneCall,
  Plus,
  Send,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { PlanTimerCard } from './PlanTimerCard';
import { DEFAULT_BANNERS, getPlanImage, INVESTMENT_PLANS } from '../data/plans';
import type { ActiveInvestment, AppPage, BannerSlide, InvestmentPlan } from '../types';

interface DashboardViewProps {
  balance: number;
  activePlanTotal: number;
  banners?: BannerSlide[];
  plans?: InvestmentPlan[];
  activeInvestments?: ActiveInvestment[];
  onInvest: (plan: InvestmentPlan) => boolean;
  onNavigate: (page: AppPage) => void;
  onOpenModal: (modal: 'checkin' | 'tasks' | 'spin' | 'channel' | 'notifications') => void;
  onSyncNow?: () => void;
}

export function DashboardView({
  balance,
  activePlanTotal,
  banners = DEFAULT_BANNERS,
  plans = INVESTMENT_PLANS,
  activeInvestments = [],
  onInvest,
  onNavigate,
  onOpenModal,
  onSyncNow,
}: DashboardViewProps) {
  const safeBanners = banners.length > 0 ? banners : DEFAULT_BANNERS;
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setHeroIndex((prev) => (prev >= safeBanners.length ? 0 : prev));
  }, [safeBanners.length]);

  useEffect(() => {
    if (safeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % safeBanners.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [safeBanners.length]);

  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleConfirmInvest = () => {
    if (!selectedPlan) return;
    const ok = onInvest(selectedPlan);
    if (ok) {
      setFeedback({
        type: 'ok',
        text: `${selectedPlan.vip} · ${selectedPlan.name} সফলভাবে চালু হয়েছে।`,
      });
      setSelectedPlan(null);
    } else {
      setFeedback({
        type: 'err',
        text: `${selectedPlan.name} (৳${selectedPlan.price.toFixed(2)}) চালু করতে পর্যাপ্ত ব্যালেন্স নেই। আগে ডিপোজিট করুন।`,
      });
    }
  };

  return (
    <div className="relative pb-28 md:pb-12">
      {/* Curved royal blue hero header with admin-controlled auto-sliding background banners */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A2D7C] via-[#1046BF] to-[#1A5BF0] text-white rounded-b-[32px] md:rounded-[32px] px-5 pt-6 pb-16 md:px-8 md:pt-8 md:pb-16 shadow-[0_12px_32px_rgba(16,70,191,0.22)]">
        {/* Sliding banner images */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${heroIndex * 100}%)` }}
        >
          {safeBanners.map((banner) => (
            <div key={banner.id} className="w-full h-full shrink-0 relative">
              <img
                src={banner.src}
                alt={banner.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center opacity-85"
              />
            </div>
          ))}
        </div>

        {/* Contrast scrim so white text stays crisp over every slide */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A2D7C]/90 via-[#0F3FAD]/65 to-[#1A5BF0]/35"
        />

        {/* Top bar row */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-3.5 text-left cursor-pointer group focus-visible:outline-none"
          >
            <div className="w-[50px] h-[50px] rounded-full bg-white p-1 shadow-sm shrink-0 overflow-hidden group-hover:scale-105 transition-transform flex items-center justify-center">
              <img
                src="/src/assets/images/shiprocket_logo_1798141920434.jpg"
                alt="shiprocket logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div>
              <div className="text-[12.5px] font-medium text-white/85 leading-snug">
                স্বাগতম
              </div>
              <div className="text-[19px] font-bold tracking-tight leading-tight text-white">
                shiprocket
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenModal('notifications')}
              aria-label="নোটিফিকেশন"
              className="w-[42px] h-[42px] rounded-full bg-white/15 border border-white/20 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-[19px] h-[19px] text-white" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('support')}
              aria-label="কাস্টমার সার্ভিস"
              className="w-[42px] h-[42px] rounded-full bg-white/15 border border-white/20 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Headphones className="w-[19px] h-[19px] text-white" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Balance display */}
        <div className="relative z-10 mt-7 md:mt-8">
          <div className="flex items-center gap-2 text-[14px] font-medium text-white/90">
            <CreditCard className="w-[18px] h-[18px] text-white/85" strokeWidth={1.8} />
            <span>মোট ব্যালেন্স</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1 font-extrabold tracking-tight tabular-nums">
            <span className="text-[28px] leading-none">৳</span>
            <span className="text-[40px] md:text-[46px] leading-none">{formatUsd(balance)}</span>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('active-products')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/18 hover:bg-white/25 border border-white/15 px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors cursor-pointer tabular-nums"
            >
              <TrendingUp className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
              <span>চালু প্ল্যান: ৳{formatUsd(activePlanTotal)}</span>
            </button>

            {safeBanners.length > 1 && (
              <div className="flex items-center gap-1.5 pr-1">
                {safeBanners.map((banner, idx) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`Show top banner ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === heroIndex
                        ? 'w-5 bg-white'
                        : 'w-1.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Overlapping Deposit / Withdraw action buttons */}
      <div className="relative z-10 -mt-7 px-4 md:px-6 max-w-2xl md:max-w-none mx-auto grid grid-cols-2 gap-3.5 md:gap-5">
        <button
          type="button"
          onClick={() => onNavigate('recharge')}
          className="h-[54px] md:h-[58px] rounded-[18px] bg-[#2160E8] hover:bg-[#1952CC] active:scale-[0.98] text-white font-semibold text-[16px] flex items-center justify-center gap-2.5 shadow-btn-blue transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="w-7 h-7 rounded-[8px] bg-white/20 flex items-center justify-center">
            <Plus className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          <span>ডিপোজিট</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('withdraw')}
          className="h-[54px] md:h-[58px] rounded-[18px] bg-[#14B473] hover:bg-[#109D63] active:scale-[0.98] text-white font-semibold text-[16px] flex items-center justify-center gap-2.5 shadow-btn-green transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="w-7 h-7 rounded-[8px] bg-white/20 flex items-center justify-center">
            <ArrowUp className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          <span>উইথড্র</span>
        </button>
      </div>

      {/* Quick services section */}
      <section className="mt-7 px-4 md:px-1">
        <h2 className="text-[19px] font-bold text-[#0F172A] tracking-tight mb-4">
          দ্রুত সেবা
        </h2>

        <div className="grid grid-cols-4 gap-2.5 md:gap-4">
          <button
            type="button"
            onClick={() => onOpenModal('checkin')}
            className="bg-white rounded-[20px] px-1.5 py-4 md:px-4 md:py-5 flex flex-col items-center text-center shadow-quick-tile hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-[14px] bg-[#2563EB] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(37,99,235,0.3)]">
              <Calendar className="w-[22px] h-[22px]" strokeWidth={2.1} />
            </div>
            <span className="mt-3 text-[12.5px] md:text-[14px] font-bold text-[#0F172A] leading-tight">
              চেক-ইন
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              দৈনিক বোনাস
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('tasks')}
            className="bg-white rounded-[20px] px-1.5 py-4 md:px-4 md:py-5 flex flex-col items-center text-center shadow-quick-tile hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-[14px] bg-[#8B3DFF] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(139,61,255,0.3)]">
              <Users className="w-[22px] h-[22px]" strokeWidth={2.1} />
            </div>
            <span className="mt-3 text-[12.5px] md:text-[14px] font-bold text-[#0F172A] leading-tight">
              ডেইলি টাস্ক
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              রেফার ও আয়
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('spin')}
            className="bg-white rounded-[20px] px-1.5 py-4 md:px-4 md:py-5 flex flex-col items-center text-center shadow-quick-tile hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-[14px] bg-[#E9234B] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(233,35,75,0.3)]">
              <Gift className="w-[22px] h-[22px]" strokeWidth={2.1} />
            </div>
            <span className="mt-3 text-[12.5px] md:text-[14px] font-bold text-[#0F172A] leading-tight">
              স্পিন বোনাস
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              লাকি ড্র
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('channel')}
            className="bg-white rounded-[20px] px-1.5 py-4 md:px-4 md:py-5 flex flex-col items-center text-center shadow-quick-tile hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-[46px] h-[46px] md:w-[52px] md:h-[52px] rounded-[14px] bg-[#1391E3] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(19,145,227,0.3)]">
              <Send className="w-[21px] h-[21px] -translate-x-0.5 translate-y-0.5" strokeWidth={2.1} />
            </div>
            <span className="mt-3 text-[12.5px] md:text-[14px] font-bold text-[#0F172A] leading-tight">
              চ্যানেল
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              টেলিগ্রাম
            </span>
          </button>
        </div>
      </section>

      {/* All Investment Packages displayed on lower part of Home Page */}
      <section className="mt-7 px-4 md:px-1">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-[4px] h-5 rounded-full bg-[#246BFD]" />
            <h2 className="text-[19px] font-bold text-[#0F172A] tracking-tight">
              ইনভেস্টমেন্ট প্ল্যান
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('invest')}
            className="text-[13px] font-semibold text-[#246BFD] hover:text-[#1A58DB] transition-colors cursor-pointer whitespace-nowrap"
          >
            সব দেখুন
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="relative bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute top-0 right-0 z-10 bg-gradient-to-r from-[#22B8CF] to-[#2B82F6] text-white text-[12px] font-bold px-4 py-1.5 rounded-bl-[14px] tracking-wide">
                {plan.vip}
              </div>

              <div>
                <div className="relative h-36 -mx-5 -mt-5 mb-4 overflow-hidden bg-[#0A2D7C]">
                  <img
                    src={plan.image || getPlanImage(plan.id, plan.vip)}
                    alt={`${plan.name} cargo fleet`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <h3 className="text-[17px] font-bold leading-snug drop-shadow truncate">
                      {plan.name}
                    </h3>
                    <span className="text-[18px] font-extrabold tabular-nums drop-shadow shrink-0">
                      ৳{plan.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-[12px] bg-[#F6F8FC] px-4 py-3.5 space-y-2.5 text-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">দৈনিক আয়</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      ৳{plan.dailyIncome.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">মোট আয়</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      ৳{plan.totalRevenue.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">মেয়াদ</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {plan.cycleDays} দিন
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
                ইনভেস্ট করুন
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
      </section>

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
                প্ল্যান নিশ্চিত করুন · {selectedPlan.vip}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[14px] bg-[#F6F8FC] p-4 space-y-2.5 text-[14px] mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">প্ল্যানের নাম</span>
                <span className="font-semibold text-slate-900">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">প্ল্যান মূল্য</span>
                <span className="font-bold text-[#246BFD] tabular-nums">
                  ৳{selectedPlan.price.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">দৈনিক আয়</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ৳{selectedPlan.dailyIncome.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">আপনার ব্যালেন্স</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ৳{balance.toFixed(2)}
                </span>
              </div>
            </div>

            {balance < selectedPlan.price ? (
              <div className="space-y-2.5">
                <p className="text-[13px] text-rose-600 font-medium text-center">
                  পর্যাপ্ত ব্যালেন্স নেই। আরও অন্তত <span className="tabular-nums">৳{(selectedPlan.price - balance).toFixed(2)}</span> ডিপোজিট করুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(null);
                    onNavigate('recharge');
                  }}
                  className="w-full h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
                >
                  ডিপোজিটে যান
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="h-11 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInvest}
                  className="h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
                >
                  নিশ্চিত করুন
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating circular blue phone/support button -> Live Customer Service Chat */}
      <button
        type="button"
        onClick={() => onNavigate('support')}
        aria-label="কাস্টমার সার্ভিস চ্যাট খুলুন"
        className="fixed right-4 bottom-24 md:right-8 md:bottom-8 z-30 w-[54px] h-[54px] rounded-full bg-[#246BFD] hover:bg-[#1A58DB] text-white shadow-[0_10px_24px_rgba(36,107,253,0.42)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <PhoneCall className="w-6 h-6" strokeWidth={2.2} />
        <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#EF4444] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
          1
        </span>
      </button>
    </div>
  );
}
