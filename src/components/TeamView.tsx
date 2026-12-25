import { useState } from 'react';
import { Check, Copy, Gem, Share2, X } from 'lucide-react';
import { PiggyBankArtwork } from './BrandArtwork';

interface TeamViewProps {
  inviteCode: string;
  commissionBonus: number;
  todayBonus: number;
  totalPromotions: number;
  level1Rate?: number;
  level2Rate?: number;
  level3Rate?: number;
  level1Members?: number;
  level2Members?: number;
  level3Members?: number;
  level1Deposit?: number;
  level2Deposit?: number;
  level3Deposit?: number;
  level1Earned?: number;
  level2Earned?: number;
  level3Earned?: number;
}

export function TeamView({
  inviteCode,
  commissionBonus,
  todayBonus,
  totalPromotions,
  level1Rate = 20,
  level2Rate = 3,
  level3Rate = 1,
  level1Members = 0,
  level2Members = 0,
  level3Members = 0,
  level1Deposit = 0,
  level2Deposit = 0,
  level3Deposit = 0,
  level1Earned = 0,
  level2Earned = 0,
  level3Earned = 0,
}: TeamViewProps) {
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState(false);

  const inviteUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${inviteCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // ignore sandbox clipboard block
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'shiprocket এ যোগ দিন',
          text: `আমার রেফারেল কোড ${inviteCode} দিয়ে রেজিস্ট্রেশন করুন এবং ৳200 বোনাস পান!`,
          url: inviteUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    await handleCopy();
  };

  const formatTk = (amount: number) =>
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const tiers = [
    { level: 'LV1', rate: `${level1Rate}%`, members: level1Members, deposit: level1Deposit, earned: level1Earned },
    { level: 'LV2', rate: `${level2Rate}%`, members: level2Members, deposit: level2Deposit, earned: level2Earned },
    { level: 'LV3', rate: `${level3Rate}%`, members: level3Members, deposit: level3Deposit, earned: level3Earned },
  ];

  return (
    <div className="pb-28 md:pb-12 pt-4 md:pt-2 px-4 md:px-0 max-w-2xl mx-auto">
      {/* Blue Commission Bonus Hero Card */}
      <section className="relative rounded-[24px] bg-gradient-to-b from-[#4579F5] via-[#3A6CEE] to-[#325EE2] text-white p-6 sm:p-8 shadow-[0_14px_32px_rgba(50,94,226,0.28)] overflow-hidden">
        <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-white/10 blur-3xl" />

        <div className="flex justify-end relative z-10">
          <button
            type="button"
            onClick={() => setShowInvite(true)}
            className="bg-gradient-to-r from-[#FFA11E] to-[#FF7B00] hover:from-[#FF9608] hover:to-[#EA6E00] text-white text-[14px] font-semibold px-5 py-1.5 rounded-[10px] shadow-[0_6px_16px_rgba(255,123,0,0.35)] underline underline-offset-2 transition-all cursor-pointer active:scale-95"
          >
            ইনভাইট
          </button>
        </div>

        <div className="relative z-10 -mt-2 mb-3">
          <PiggyBankArtwork />
        </div>

        <div className="relative z-10">
          <div className="text-[19px] font-medium text-white/95">কমিশন বোনাস</div>
          <div className="mt-1 text-[40px] sm:text-[46px] font-bold tracking-tight tabular-nums leading-none">
            ৳{formatTk(commissionBonus)}
          </div>

          <div className="mt-5 space-y-1.5 text-[14.5px] text-white/90 leading-snug">
            <div className="tabular-nums">সরাসরি রেফারেল (লেভেল 1): {level1Rate}%</div>
            <div className="tabular-nums">পরোক্ষ রেফারেল (লেভেল 2): {level2Rate}%</div>
            <div className="tabular-nums">পরোক্ষ রেফারেল (লেভেল 3): {level3Rate}%</div>
          </div>

          <div className="border-t border-white/25 my-5" />

          <div className="grid grid-cols-2 text-center gap-4">
            <div>
              <div className="text-[22px] font-semibold tabular-nums leading-tight">
                ৳{formatTk(todayBonus)}
              </div>
              <div className="mt-1 text-[13.5px] text-white/85">আজকের বোনাস</div>
            </div>
            <div>
              <div className="text-[22px] font-semibold tabular-nums leading-tight">
                {totalPromotions}
              </div>
              <div className="mt-1 text-[13.5px] text-white/85">মোট রেফারেল</div>
            </div>
          </div>
        </div>
      </section>

      {/* Referral Link Copy & Share Box */}
      <section className="mt-4 bg-white rounded-[20px] p-4 shadow-card-soft space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[14.5px] font-bold text-slate-900">আপনার রেফারেল লিংক</span>
          <span className="text-[13px] font-bold text-[#246BFD] tracking-wider tabular-nums">{inviteCode}</span>
        </div>
        <div className="rounded-[10px] bg-[#F4F7FC] px-3.5 py-2.5 text-[12.5px] text-slate-600 truncate">
          {inviteUrl}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="h-10 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'কপি হয়েছে!' : 'লিংক কপি করুন'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="h-10 rounded-[10px] bg-[#14B473] hover:bg-[#109D63] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>লিংক শেয়ার করুন</span>
          </button>
        </div>
      </section>

      {/* My Commission section */}
      <section className="mt-6">
        <h2 className="text-[22px] font-bold text-slate-900 mb-3.5 tracking-tight">
          আমার কমিশন
        </h2>

        <div className="space-y-3.5">
          {tiers.map((tier) => (
            <div
              key={tier.level}
              className="bg-white rounded-[16px] shadow-card-soft overflow-hidden border border-slate-100"
            >
              <div className="bg-[#EBF4FF] px-4 py-3 flex items-center gap-2.5">
                <Gem className="w-5 h-5 text-[#60A5FA]" strokeWidth={2.2} />
                <span className="text-[16px] font-bold text-[#1E56C5] tabular-nums">
                  {tier.level} {tier.rate}
                </span>
              </div>
              <div className="px-4 py-4 grid grid-cols-3 text-center gap-2">
                <div>
                  <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                    {tier.members}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">সদস্য</div>
                </div>
                <div>
                  <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                    ৳{tier.deposit.toFixed(2)}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">ডিপোজিট</div>
                </div>
                <div>
                  <div className="text-[16px] font-bold text-[#246BFD] tabular-nums">
                    ৳{tier.earned.toFixed(2)}
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">আয়</div>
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
              <h3 className="text-[18px] font-bold text-slate-900">বন্ধুদের ইনভাইট করুন</h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[14px] bg-[#F4F7FC] p-4 text-center mb-4">
              <div className="text-[12px] font-medium text-slate-500">আপনার রেফারেল কোড</div>
              <div className="mt-1 text-[24px] font-extrabold tracking-[0.12em] text-[#246BFD] tabular-nums">
                {inviteCode}
              </div>
            </div>

            <div className="text-[12.5px] font-medium text-slate-500 mb-1.5">রেফারেল লিংক</div>
            <div className="flex items-center gap-2 rounded-[10px] bg-slate-100 px-3 py-2.5 mb-4">
              <span className="text-[12.5px] text-slate-700 truncate flex-1">{inviteUrl}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="h-11 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'কপি হয়েছে!' : 'কপি'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="h-11 rounded-[10px] bg-[#14B473] hover:bg-[#109D63] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>শেয়ার</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
