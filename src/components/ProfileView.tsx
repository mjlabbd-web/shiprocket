import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Gift,
  Headphones,
  LogOut,
  PackageCheck,
  ReceiptText,
} from 'lucide-react';
import { PlanTimerCard } from './PlanTimerCard';
import { getPlanImage } from '../data/plans';
import type { ActiveInvestment, AppPage, TransactionRecord } from '../types';

interface ProfileViewProps {
  phone: string;
  userId: string;
  balance: number;
  commissionBonus: number;
  activePlanTotal: number;
  activeCount: number;
  onNavigate: (page: AppPage) => void;
  onOpenModal: (modal: 'checkin' | 'tasks' | 'spin') => void;
  onSignOut: () => void;
}

export function ProfileView({
  phone,
  userId,
  balance,
  commissionBonus,
  activePlanTotal,
  activeCount,
  onNavigate,
  onOpenModal,
  onSignOut,
}: ProfileViewProps) {
  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const menuItems = [
    {
      label: 'Active Products',
      sub: `${activeCount} active plan${activeCount === 1 ? '' : 's'}`,
      icon: PackageCheck,
      color: 'bg-[#2563EB]',
      action: () => onNavigate('active-products'),
    },
    {
      label: 'Transaction History',
      sub: 'Deposits, plans & bonuses',
      icon: ReceiptText,
      color: 'bg-[#6366F1]',
      action: () => onNavigate('history'),
    },
    {
      label: 'Daily Check-in',
      sub: 'Claim streak rewards',
      icon: Calendar,
      color: 'bg-[#2160E8]',
      action: () => onOpenModal('checkin'),
    },
    {
      label: 'Lucky Spin Reward',
      sub: 'Free daily spin wheel',
      icon: Gift,
      color: 'bg-[#E9234B]',
      action: () => onOpenModal('spin'),
    },
    {
      label: 'Customer Support',
      sub: 'Live chat with support',
      icon: Headphones,
      color: 'bg-[#14B473]',
      action: () => onNavigate('support'),
    },
  ];

  return (
    <div className="pb-28 md:pb-12">
      {/* Curved blue header matching Dashboard */}
      <section className="bg-gradient-to-br from-[#0A2D7C] via-[#1046BF] to-[#1A5BF0] text-white rounded-b-[32px] md:rounded-[32px] px-5 pt-7 pb-10 md:px-8 md:pt-8 md:pb-10 shadow-[0_12px_32px_rgba(16,70,191,0.2)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-[56px] h-[56px] rounded-full bg-white p-1 shadow-sm shrink-0 overflow-hidden flex items-center justify-center">
              <img
                src="/src/assets/images/shiprocket_logo_1798141920434.jpg"
                alt="shiprocket logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[18px] font-bold truncate">{phone || '+880 1700000000'}</div>
              <div className="text-[13px] text-white/80 tabular-nums mt-0.5">
                ID: {userId}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/20 text-[13px] font-semibold transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-[16px] bg-white/12 py-3 px-2">
            <div className="text-[17px] font-bold tabular-nums">৳{formatUsd(balance)}</div>
            <div className="text-[11.5px] text-white/80 mt-0.5">Balance</div>
          </div>
          <div className="rounded-[16px] bg-white/12 py-3 px-2">
            <div className="text-[17px] font-bold tabular-nums">৳{formatUsd(activePlanTotal)}</div>
            <div className="text-[11.5px] text-white/80 mt-0.5">Active Plan</div>
          </div>
          <div className="rounded-[16px] bg-white/12 py-3 px-2">
            <div className="text-[17px] font-bold tabular-nums">৳{formatUsd(commissionBonus)}</div>
            <div className="text-[11.5px] text-white/80 mt-0.5">Commission</div>
          </div>
        </div>
      </section>

      {/* Menu rows */}
      <div className="px-4 md:px-0 mt-5 max-w-2xl mx-auto">
        <div className="bg-white rounded-[22px] shadow-card-soft divide-y divide-slate-100 overflow-hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-[12px] ${item.color} text-white flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-[19px] h-[19px]" strokeWidth={2} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-semibold text-slate-900">{item.label}</div>
                  <div className="text-[12px] text-slate-400 truncate">{item.sub}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ActiveProductsViewProps {
  investments: ActiveInvestment[];
  onBack: () => void;
  onExplorePlans: () => void;
  onSyncNow?: () => void;
}

export function ActiveProductsView({
  investments,
  onBack,
  onExplorePlans,
  onSyncNow,
}: ActiveProductsViewProps) {
  return (
    <div className="min-h-[calc(100vh-68px)] pb-28 md:pb-12 bg-[#F4F7FC]">
      <div className="sticky top-0 md:static z-30 bg-white md:bg-transparent border-b border-slate-100 md:border-none h-14 px-4 md:px-0 flex items-center justify-between md:mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-[18px] font-semibold text-slate-900">Active Products</h1>
        <span className="w-12" />
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-2xl mx-auto">
        {investments.length === 0 ? (
          <div className="bg-white rounded-[20px] p-10 text-center shadow-card-soft">
            <PackageCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-[17px] font-bold text-slate-900">No active plans yet</h2>
            <p className="mt-1.5 text-[13.5px] text-slate-500">
              Select an investment plan to activate it in this demo preview.
            </p>
            <button
              type="button"
              onClick={onExplorePlans}
              className="mt-5 px-6 h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold cursor-pointer"
            >
              Browse Plans
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {investments.map((inv) => (
              <div
                key={inv.id}
                className="relative bg-white rounded-[20px] p-5 shadow-card-soft overflow-hidden"
              >
                <div className="absolute top-0 right-0 z-10 bg-gradient-to-r from-[#22B8CF] to-[#2B82F6] text-white text-[12px] font-bold px-4 py-1 rounded-bl-[12px]">
                  {inv.vip}
                </div>
                <div className="relative h-36 -mx-5 -mt-5 mb-3 overflow-hidden bg-[#0A2D7C]">
                  <img
                    src={getPlanImage(inv.planId, inv.vip)}
                    alt={`${inv.name} cargo fleet`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <h2 className="text-[17px] font-bold drop-shadow truncate">{inv.name}</h2>
                    <div className="text-[16px] font-extrabold tabular-nums drop-shadow shrink-0">
                      ৳{inv.price.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 rounded-[12px] bg-[#F6F8FC] p-3.5 grid grid-cols-3 gap-2 text-center text-[13px]">
                  <div>
                    <div className="font-bold text-slate-900 tabular-nums">৳{inv.dailyIncome.toFixed(2)}</div>
                    <div className="text-slate-400 text-[11.5px]">Daily Income</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 tabular-nums">৳{inv.totalRevenue.toFixed(2)}</div>
                    <div className="text-slate-400 text-[11.5px]">Total Revenue</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 tabular-nums">
                      {inv.daysElapsed}/{inv.cycleDays}d
                    </div>
                    <div className="text-slate-400 text-[11.5px]">Cycle</div>
                  </div>
                </div>
                <PlanTimerCard investment={inv} onCycleComplete={onSyncNow} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface HistoryViewProps {
  transactions: TransactionRecord[];
  onBack: () => void;
}

export function HistoryView({ transactions, onBack }: HistoryViewProps) {
  return (
    <div className="min-h-[calc(100vh-68px)] pb-28 md:pb-12 bg-[#F4F7FC]">
      <div className="sticky top-0 md:static z-30 bg-white md:bg-transparent border-b border-slate-100 md:border-none h-14 px-4 md:px-0 flex items-center justify-between md:mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-[18px] font-semibold text-slate-900">History</h1>
        <span className="w-12" />
      </div>

      <div className="px-4 md:px-0 pt-4 md:pt-0 max-w-2xl mx-auto">
        {transactions.length === 0 ? (
          <div className="bg-white rounded-[20px] p-10 text-center shadow-card-soft">
            <Clock className="w-11 h-11 text-slate-300 mx-auto mb-3" />
            <h2 className="text-[16px] font-bold text-slate-900">No records yet</h2>
            <p className="mt-1 text-[13.5px] text-slate-500">
              Your check-ins, spins, deposits, and plan activations will appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-[20px] shadow-card-soft divide-y divide-slate-100 overflow-hidden">
            {transactions.map((tx) => {
              const isCredit = tx.amount >= 0;
              return (
                <div key={tx.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-slate-900 truncate">
                      {tx.title}
                    </div>
                    <div className="text-[12px] text-slate-400 mt-0.5">
                      {tx.createdAt}
                      {tx.method ? ` · ${tx.method}` : ''}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`text-[15px] font-bold tabular-nums ${
                        isCredit ? 'text-[#14B473]' : 'text-slate-800'
                      }`}
                    >
                      {isCredit ? '+' : '-'}৳{Math.abs(tx.amount).toFixed(2)}
                    </div>
                    <span
                      className={`inline-block mt-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        tx.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-600'
                          : tx.status === 'Approved' || tx.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
