import { useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Gift,
  Lock,
  Send,
  X,
} from 'lucide-react';
import { CHECK_IN_REWARDS, DAILY_TASKS, SPIN_SEGMENTS } from '../data/plans';

export type QuickModalType =
  | 'checkin'
  | 'tasks'
  | 'spin'
  | 'channel'
  | 'notifications'
  | null;

interface QuickModalsProps {
  activeModal: QuickModalType;
  onClose: () => void;
  checkedInDays: number[];
  hasCheckedInToday: boolean;
  onCheckIn: (day: number, reward: number) => void;
  claimedTasks: string[];
  hasApprovedDeposit: boolean;
  totalReferrals: number;
  onClaimTask: (taskId: string, title: string, reward: number) => void;
  hasSpunToday: boolean;
  onSpinWin: (reward: number) => void;
  inviteCode: string;
  telegramLink?: string;
  siteNotice?: string;
}

export function QuickModals({
  activeModal,
  onClose,
  checkedInDays,
  hasCheckedInToday,
  onCheckIn,
  claimedTasks,
  hasApprovedDeposit,
  totalReferrals,
  onClaimTask,
  hasSpunToday,
  onSpinWin,
  inviteCode,
  telegramLink = 'https://t.me/',
  siteNotice = 'shiprocket এ স্বাগতম! নতুন অ্যাকাউন্টে ৳200 রেজিস্ট্রেশন বোনাস যুক্ত করা হয়েছে।',
}: QuickModalsProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [claimingCheckIn, setClaimingCheckIn] = useState(false);

  if (!activeModal) return null;

  const nextDay = checkedInDays.length + 1;

  const handleSpin = () => {
    if (isSpinning || hasSpunToday) return;
    setIsSpinning(true);
    setSpinResult(null);
    const winningIndex = Math.floor(Math.random() * SPIN_SEGMENTS.length);
    const segmentAngle = 360 / SPIN_SEGMENTS.length;
    const targetRotation =
      rotation + 360 * 5 + (360 - winningIndex * segmentAngle - segmentAngle / 2);
    setRotation(targetRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const prize = SPIN_SEGMENTS[winningIndex];
      onSpinWin(prize.value);
      setSpinResult(
        prize.value > 0
          ? `আপনি ৳${prize.value.toFixed(2)} জিতেছেন! ব্যালেন্সে যুক্ত হয়েছে।`
          : 'আজ ভাগ্য সহায় হয়নি, আগামীকাল আবার চেষ্টা করুন!'
      );
    }, 3200);
  };

  const handleCopyInvite = async () => {
    const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${inviteCode}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore sandbox clipboard restriction
    }
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[24px] p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
        {/* 9-Day Check-in modal */}
        {activeModal === 'checkin' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-[12px] bg-[#2563EB] text-white flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-[17px] font-bold text-slate-900">ডেইলি চেক-ইন</h3>
                  <p className="text-[12px] text-slate-400">
                    9 দিনের ধারাবাহিকতা · একদিন বাদ গেলে রিসেট হবে
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-5">
              {CHECK_IN_REWARDS.map((item) => {
                const done = checkedInDays.includes(item.day);
                const isToday = !hasCheckedInToday && item.day === nextDay;
                return (
                  <div
                    key={item.day}
                    className={`rounded-[14px] p-3 text-center border ${
                      done
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                        : isToday
                          ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-md'
                          : 'bg-[#F8FAFC] border-slate-100 text-slate-600'
                    }`}
                  >
                    <div className="text-[11px] font-medium opacity-80">দিন {item.day}</div>
                    <div className="mt-1 text-[15px] font-bold tabular-nums">
                      {done ? <Check className="w-4 h-4 mx-auto" /> : `+৳${item.reward}`}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={hasCheckedInToday || claimingCheckIn || nextDay > CHECK_IN_REWARDS.length}
              onClick={() => {
                if (hasCheckedInToday || claimingCheckIn) return;
                setClaimingCheckIn(true);
                const target = CHECK_IN_REWARDS[Math.min(nextDay - 1, CHECK_IN_REWARDS.length - 1)];
                onCheckIn(target.day, target.reward);
                setTimeout(() => setClaimingCheckIn(false), 1200);
              }}
              className="w-full h-12 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold cursor-pointer disabled:cursor-not-allowed"
            >
              {hasCheckedInToday
                ? 'আজকের বোনাস নেওয়া হয়েছে · আগামীকাল আসুন'
                : nextDay > CHECK_IN_REWARDS.length
                  ? '9 দিনের বোনাস সম্পন্ন হয়েছে'
                  : claimingCheckIn
                    ? 'সংগ্রহ করা হচ্ছে...'
                    : `দিন ${nextDay} এর বোনাস নিন (+৳${CHECK_IN_REWARDS[nextDay - 1].reward})`}
            </button>
          </div>
        )}

        {/* Sequential 4 Daily Tasks modal */}
        {activeModal === 'tasks' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[18px] font-bold text-slate-900">দৈনিক টাস্ক</h3>
                <p className="text-[12px] text-slate-400">একটি একটি করে টাস্ক সম্পন্ন করুন</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-4">
              {DAILY_TASKS.map((task, idx) => {
                const isClaimed = claimedTasks.includes(task.id);
                const prevClaimed = idx === 0 || claimedTasks.includes(DAILY_TASKS[idx - 1].id);
                const progress =
                  task.type === 'deposit'
                    ? hasApprovedDeposit
                      ? 1
                      : 0
                    : Math.min(totalReferrals, task.target);
                const isReady = prevClaimed && !isClaimed && progress >= task.target;

                return (
                  <div
                    key={task.id}
                    className={`rounded-[14px] p-3.5 flex items-center justify-between gap-3 ${
                      !prevClaimed && !isClaimed ? 'bg-slate-50 opacity-75' : 'bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-slate-900 flex items-center gap-1.5">
                        {!prevClaimed && !isClaimed && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                        <span className="truncate">{task.title}</span>
                      </div>
                      <div className="text-[12px] text-slate-500 mt-0.5">
                        {task.subtitle} ({progress}/{task.target})
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => onClaimTask(task.id, task.title, task.reward)}
                      className={`px-3.5 py-2 rounded-[10px] text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        isClaimed
                          ? 'bg-emerald-50 text-emerald-700 cursor-default'
                          : isReady
                            ? 'bg-[#8B3DFF] hover:bg-[#7A2BE8] text-white'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isClaimed ? 'নেওয়া হয়েছে' : isReady ? `নিন ৳${task.reward}` : `৳${task.reward}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopyInvite}
              className="w-full h-11 rounded-[12px] bg-[#F4F7FC] hover:bg-slate-200/70 text-[#246BFD] font-semibold text-[14px] cursor-pointer"
            >
              {copiedInvite ? 'রেফারেল লিংক কপি হয়েছে!' : `রেফার কোড কপি করুন: ${inviteCode}`}
            </button>
          </div>
        )}

        {/* Spin Reward modal (unchanged logic, ৳ symbol) */}
        {activeModal === 'spin' && (
          <div className="text-center">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-[10px] bg-[#E9234B] text-white flex items-center justify-center">
                  <Gift className="w-4 h-4" />
                </span>
                <h3 className="text-[18px] font-bold text-slate-900">স্পিন বোনাস</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-56 h-56 mx-auto my-4">
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[16px] border-l-transparent border-r-transparent border-t-[#0F172A]" />

              <svg
                viewBox="0 0 200 200"
                className="w-full h-full drop-shadow-lg"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? 'transform 3.2s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                }}
              >
                {SPIN_SEGMENTS.map((seg, i) => {
                  const angle = 360 / SPIN_SEGMENTS.length;
                  const startRad = ((i * angle - 90) * Math.PI) / 180;
                  const endRad = (((i + 1) * angle - 90) * Math.PI) / 180;
                  const x1 = 100 + 96 * Math.cos(startRad);
                  const y1 = 100 + 96 * Math.sin(startRad);
                  const x2 = 100 + 96 * Math.cos(endRad);
                  const y2 = 100 + 96 * Math.sin(endRad);
                  const textAngle = i * angle + angle / 2;
                  return (
                    <g key={seg.label + i}>
                      <path
                        d={`M100,100 L${x1},${y1} A96,96 0 0,1 ${x2},${y2} Z`}
                        fill={seg.color}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x="100"
                        y="32"
                        fill="#FFFFFF"
                        fontSize="12"
                        fontWeight="700"
                        textAnchor="middle"
                        transform={`rotate(${textAngle} 100 100)`}
                      >
                        {seg.label}
                      </text>
                    </g>
                  );
                })}
                <circle cx="100" cy="100" r="22" fill="#FFFFFF" />
                <text x="100" y="105" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="800">
                  SPIN
                </text>
              </svg>
            </div>

            {spinResult && (
              <p className="mb-3 text-[14px] font-semibold text-emerald-700 bg-emerald-50 py-2 px-3 rounded-[10px]">
                {spinResult}
              </p>
            )}

            <button
              type="button"
              disabled={isSpinning || hasSpunToday}
              onClick={handleSpin}
              className="w-full h-12 rounded-[12px] bg-[#E9234B] hover:bg-[#D11D41] disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold cursor-pointer disabled:cursor-not-allowed"
            >
              {isSpinning ? 'ঘুরছে...' : hasSpunToday ? 'আগামীকাল আবার চেষ্টা করুন' : 'এখনই স্পিন করুন'}
            </button>
          </div>
        )}

        {/* Telegram Channel modal */}
        {activeModal === 'channel' && (
          <div className="text-center">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-16 h-16 rounded-[20px] bg-[#1391E3] text-white flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Send className="w-8 h-8 -translate-x-0.5 translate-y-0.5" />
            </div>
            <h3 className="text-[19px] font-bold text-slate-900">অফিসিয়াল চ্যানেল</h3>
            <p className="mt-2 text-[14px] text-slate-500 leading-relaxed">
              সকল ঘোষণা, বোনাস ইভেন্ট এবং প্ল্যাটফর্মের আপডেট পেতে আমাদের টেলিগ্রাম চ্যানেলে যুক্ত হোন।
            </p>
            <div className="mt-3 text-[12.5px] text-[#1391E3] font-medium break-all">
              {telegramLink}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full h-11 rounded-[12px] bg-[#1391E3] hover:bg-[#0F7EC7] text-white font-semibold cursor-pointer"
            >
              সম্পন্ন
            </button>
          </div>
        )}

        {/* Notifications modal */}
        {activeModal === 'notifications' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#246BFD]" />
                <h3 className="text-[18px] font-bold text-slate-900">নোটিফিকেশন</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-[14px] bg-[#F4F7FC] p-3.5">
                <div className="text-[14px] font-semibold text-slate-900">ঘোষণা</div>
                <div className="text-[12.5px] text-slate-500 mt-1">{siteNotice}</div>
              </div>
              <div className="rounded-[14px] bg-[#F4F7FC] p-3.5">
                <div className="text-[14px] font-semibold text-slate-900">ডেইলি চেক-ইন</div>
                <div className="text-[12.5px] text-slate-500 mt-1">
                  প্রতিদিন নিয়মিত লগইন করে 9তম দিনে সর্বোচ্চ ৳20 পর্যন্ত বোনাস সংগ্রহ করুন।
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
