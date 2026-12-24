import {
  ArrowUp,
  Bell,
  Calendar,
  CreditCard,
  Gift,
  Headphones,
  PhoneCall,
  Plus,
  Send,
  TrendingUp,
  Users,
} from 'lucide-react';
import { GalaxyPromoBanner } from './BrandArtwork';
import type { AppPage } from '../types';

interface DashboardViewProps {
  balance: number;
  activePlanTotal: number;
  onNavigate: (page: AppPage) => void;
  onOpenModal: (modal: 'checkin' | 'tasks' | 'spin' | 'channel' | 'notifications' | 'support') => void;
}

export function DashboardView({
  balance,
  activePlanTotal,
  onNavigate,
  onOpenModal,
}: DashboardViewProps) {
  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="relative pb-28 md:pb-12">
      {/* Curved royal blue hero header matching Dashboard screenshot with shiprocket banner & logo */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A2D7C] via-[#1046BF] to-[#1A5BF0] text-white rounded-b-[32px] md:rounded-[32px] px-5 pt-6 pb-14 md:px-8 md:pt-8 md:pb-14 shadow-[0_12px_32px_rgba(16,70,191,0.22)]">
        <img
          src="/src/assets/images/shiprocket_banner_1798141919717.jpg"
          alt="shiprocket hero banner"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A2D7C]/90 via-[#0F3FAD]/55 to-[#1A5BF0]/25"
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
                Welcome back to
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
              aria-label="Notifications"
              className="w-[42px] h-[42px] rounded-full bg-white/15 border border-white/20 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-[19px] h-[19px] text-white" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('support')}
              aria-label="Customer support"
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
            <span>Total available balance</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1 font-extrabold tracking-tight tabular-nums">
            <span className="text-[28px] leading-none">$</span>
            <span className="text-[40px] md:text-[46px] leading-none">{formatUsd(balance)}</span>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => onNavigate('active-products')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/18 hover:bg-white/25 border border-white/15 px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors cursor-pointer tabular-nums"
            >
              <TrendingUp className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
              <span>Active plan: ${formatUsd(activePlanTotal)}</span>
            </button>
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
          <span>Deposit</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('withdraw')}
          className="h-[54px] md:h-[58px] rounded-[18px] bg-[#14B473] hover:bg-[#109D63] active:scale-[0.98] text-white font-semibold text-[16px] flex items-center justify-center gap-2.5 shadow-btn-green transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="w-7 h-7 rounded-[8px] bg-white/20 flex items-center justify-center">
            <ArrowUp className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          <span>Withdraw</span>
        </button>
      </div>

      {/* Quick services section */}
      <section className="mt-7 px-4 md:px-1">
        <h2 className="text-[19px] font-bold text-[#0F172A] tracking-tight mb-4">
          Quick services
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
              Check-in
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              Daily reward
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
              Daily Task
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              Invite &amp; earn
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
              Spin Reward
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              Lucky draw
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
              Channel
            </span>
            <span className="mt-1 text-[10.5px] md:text-[12px] text-slate-400 leading-tight">
              Telegram
            </span>
          </button>
        </div>
      </section>

      {/* Promotional Samsung Galaxy S24 Ultra banner */}
      <section className="mt-5 px-4 md:px-1">
        <GalaxyPromoBanner onClick={() => onNavigate('invest')} />
      </section>

      {/* Floating circular blue phone/support button with red "1" badge */}
      <button
        type="button"
        onClick={() => onOpenModal('support')}
        aria-label="Open support chat"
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
