import { useEffect } from 'react';
import { Send, Users, X } from 'lucide-react';

interface WelcomePopupProps {
  open: boolean;
  telegramLink?: string;
  onClose: () => void;
}

const POPUP_IMAGE_SRC = '/assets/aistudio/file_00000000145c9208b75caeb969b7020b_93ec748e.png';
const TELEGRAM_CHANNEL_URL = 'https://t.me/SHIPROCKET247';
const TELEGRAM_GROUP_URL = 'https://t.me/+ULduwbNtlp42ZDM9';

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function WelcomePopup({ open, telegramLink, onClose }: WelcomePopupProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const channelUrl = TELEGRAM_CHANNEL_URL || (isSafeHttpUrl(telegramLink) ? telegramLink!.trim() : '');
  const groupUrl = TELEGRAM_GROUP_URL;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#061A4A]/70 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="ShipRocket ঘোষণা"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-[24px] bg-[#0A2D7C] shadow-[0_24px_60px_rgba(10,45,124,0.45)] border border-[#246BFD]/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <img
            src={POPUP_IMAGE_SRC}
            alt="ShipRocket স্বাগতম ঘোষণা"
            className="w-full h-auto block select-none"
            draggable={false}
          />

          {/* Interactive close button aligned directly over the image's X icon */}
          <button
            type="button"
            onClick={onClose}
            aria-label="নোটিফিকেশন বন্ধ করুন"
            className="absolute top-[5.8%] right-[4.3%] w-[9.5%] h-[8.5%] min-w-[36px] min-h-[36px] rounded-full cursor-pointer flex items-center justify-center bg-transparent hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/70 transition-colors"
          >
            <span className="sr-only">বন্ধ করুন</span>
            <X className="w-4 h-4 text-transparent" aria-hidden="true" />
          </button>

          {/* Hotspot over image's built-in Telegram Channel button */}
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="টেলিগ্রাম চ্যানেল খুলুন"
            className="absolute bottom-[4.8%] left-[28%] right-[28%] h-[8%] rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/70"
          />
        </div>

        {/* Telegram Channel & Group buttons matching website blue theme */}
        <div className="grid grid-cols-2 gap-2.5 p-3 bg-gradient-to-r from-[#0A2D7C] via-[#1046BF] to-[#1A5BF0] border-t border-white/20">
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 h-11 px-3 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] active:scale-[0.98] text-white text-[13px] font-bold shadow-[0_6px_16px_rgba(36,107,253,0.35)] border border-white/20 transition-all"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span className="truncate">টেলিগ্রাম চ্যানেল</span>
          </a>

          <a
            href={groupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 h-11 px-3 rounded-[12px] bg-[#0EA5E9] hover:bg-[#0284C7] active:scale-[0.98] text-white text-[13px] font-bold shadow-[0_6px_16px_rgba(14,165,233,0.32)] border border-white/20 transition-all"
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="truncate">টেলিগ্রাম গ্রুপ</span>
          </a>
        </div>
      </div>
    </div>
  );
}
