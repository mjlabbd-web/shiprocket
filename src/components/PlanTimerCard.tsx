import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { ActiveInvestment } from '../types';

const DAY_MS = 86_400_000;

interface PlanTimerCardProps {
  investment: ActiveInvestment;
  onCycleComplete?: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function PlanTimerCard({ investment, onCycleComplete }: PlanTimerCardProps) {
  const [now, setNow] = useState(() => Date.now());
  const firedRef = useRef<number | null>(null);

  const isCompleted = investment.daysElapsed >= investment.cycleDays;
  const lastPayoutMs = investment.lastPayoutAtMs || investment.startedAtMs || now;
  const nextPayoutMs = lastPayoutMs + DAY_MS;
  const remainingMs = Math.max(0, nextPayoutMs - now);
  const progressPct = Math.min(100, Math.max(0, ((DAY_MS - remainingMs) / DAY_MS) * 100));

  useEffect(() => {
    if (isCompleted) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isCompleted]);

  useEffect(() => {
    if (!isCompleted && remainingMs === 0 && firedRef.current !== lastPayoutMs) {
      firedRef.current = lastPayoutMs;
      onCycleComplete?.();
    }
  }, [isCompleted, remainingMs, lastPayoutMs, onCycleComplete]);

  if (isCompleted) {
    return (
      <div className="mt-3 rounded-[14px] bg-gradient-to-r from-[#064E3B] to-[#047857] text-white px-4 py-3 flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2 text-[12.5px] font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>Plan Completed ({investment.cycleDays}/{investment.cycleDays} Days)</span>
        </div>
        <span className="text-[12px] font-bold text-emerald-200 tabular-nums">
          +৳{(investment.dailyIncome * investment.cycleDays).toFixed(2)}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-[16px] bg-gradient-to-r from-[#0B1F4D] via-[#102E75] to-[#173F9C] text-white p-3.5 shadow-[0_8px_20px_rgba(11,31,77,0.25)] border border-white/10">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-[9px] bg-amber-400/20 border border-amber-300/30 flex items-center justify-center shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-amber-200">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">Active Plan · Next Payout</span>
            </div>
            <div className="text-[11.5px] text-white/75 tabular-nums truncate">
              Day {Math.min(investment.daysElapsed + 1, investment.cycleDays)} of {investment.cycleDays} · +৳{investment.dailyIncome.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0 rounded-[10px] bg-white/10 border border-white/15 px-2.5 py-1.5">
          <div className="text-[15px] font-extrabold tracking-wider text-amber-300 tabular-nums leading-none">
            {formatCountdown(remainingMs)}
          </div>
          <div className="text-[9px] uppercase tracking-wider text-white/65 mt-0.5 text-center">
            24h Timer
          </div>
        </div>
      </div>

      <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400 transition-all duration-1000"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
