import { useState } from 'react';
import { Check, Copy, Gem, X } from 'lucide-react';
import { PiggyBankArtwork } from './BrandArtwork';
import { COMMISSION_LEVELS } from '../data/plans';

interface TeamViewProps {
  inviteCode: string;
  commissionBonus: number;
  todayBonus: number;
  totalPromotions: number;
}

export function TeamView({
  inviteCode,
  commissionBonus,
  todayBonus,
  totalPromotions,
}: TeamViewProps) {
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState(false);

  const inviteUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://drax.app'}/?ref=${inviteCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // Fallback ignored in restricted sandboxes
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatUsd = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="pb-28 md:pb-12 pt-4 md:pt-2 px-4 md:px-0 max-w-2xl mx-auto">
      {/* Blue Commission Bonus Hero Card matching screenshot */}
      <section className="relative rounded-[24px] bg-gradient-to-b from-[#4579F5] via-[#3A6CEE] to-[#325EE2] text-white p-6 sm:p-8 shadow-[0_14px_32px_rgba(50,94,226,0.28)] overflow-hidden">
        {/* Soft background sheen */}
        <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-white/10 blur-3xl" />

        {/* Orange Invite button top-right */}
        <div className="flex justify-end relative z-10">
          <button
            type="button"
            onClick={() => setShowInvite(true)}
            className="bg-gradient-to-r from-[#FFA11E] to-[#FF7B00] hover:from-[#FF9608] hover:to-[#EA6E00] text-white text-[14px] font-semibold px-5 py-1.5 rounded-[10px] shadow-[0_6px_16px_rgba(255,123,0,0.35)] underline underline-offset-2 transition-all cursor-pointer active:scale-95"
          >
            Invite
          </button>
        </div>

        {/* Center piggy bank artwork */}
        <div className="relative z-10 -mt-2 mb-3">
          <PiggyBankArtwork />
        </div>

        {/* Bonus text & amount */}
        <div className="relative z-10">
          <div className="text-[19px] font-medium text-white/95">Commission Bonus</div>
          <div className="mt-1 text-[40px] sm:text-[46px] font-bold tracking-tight tabular-nums leading-none">
            ${formatUsd(commissionBonus)}
          </div>

          <div className="mt-5 space-y-1.5 text-[14.5px] text-white/90 leading-snug">
            <div>Direct Referral (Level 1): 8%</div>
            <div>Indirect Referral (Level 2): 3%</div>
            <div>Indirect Referral (Level 3): 0%</div>
          </div>

          <div className="border-t border-white/25 my-5" />

          <div className="grid grid-cols-2 text-center gap-4">
            <div>
              <div className="text-[22px] font-semibold tabular-nums leading-tight">
                ${formatUsd(todayBonus)}
              </div>
              <div className="mt-1 text-[13.5px] text-white/85">Today&apos;s Bonus</div>
            </div>
            <div>
              <div className="text-[22px] font-semibold tabular-nums leading-tight">
                {totalPromotions}
              </div>
              <div className="mt-1 text-[13.5px] text-white/85">Total Promotions</div>
            </div>
          </div>
        </div>
      </section>

      {/* My Commission section */}
      <section className="mt-7">
        <h2 className="text-[24px] font-semibold text-slate-900 mb-3.5 tracking-tight">
          My Commission
        </h2>

        <div className="space-y-3.5">
          {COMMISSION_LEVELS.map((tier) => (
            <div
              key={tier.level}
              className="bg-white rounded-[16px] shadow-card-soft overflow-hidden border border-slate-100"
            >
              <div className="bg-[#EBF4FF] px-4 py-3 flex items-center gap-2.5">
                <Gem className="w-5 h-5 text-[#60A5FA]" strokeWidth={2.2} />
                <span className="text-[16px] font-bold text-[#1E56C5]">
                  {tier.level} {tier.rate}
                </span>
              </div>
              <div className="px-4 py-4 grid grid-cols-3 text-center gap-2">
                <div>
                  <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                    {tier.members}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">Members</div>
                </div>
                <div>
                  <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                    ${tier.deposit.toFixed(2)}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">Deposits</div>
                </div>
                <div>
                  <div className="text-[16px] font-bold text-[#246BFD] tabular-nums">
                    ${tier.earned.toFixed(2)}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">Earned</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Invite Friends Modal */}
      {showInvite && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-[24px] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-slate-900">Invite Friends</h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                aria-label="Close invite modal"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[14px] bg-[#F4F7FC] p-4 text-center mb-4">
              <div className="text-[12px] font-medium text-slate-500">Your Referral Code</div>
              <div className="mt-1 text-[24px] font-extrabold tracking-[0.12em] text-[#246BFD] tabular-nums">
                {inviteCode}
              </div>
            </div>

            <div className="text-[12.5px] font-medium text-slate-500 mb-1.5">Referral Link</div>
            <div className="flex items-center gap-2 rounded-[10px] bg-slate-100 px-3 py-2.5 mb-4">
              <span className="text-[12.5px] text-slate-700 truncate flex-1">{inviteUrl}</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Link Copied!' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
