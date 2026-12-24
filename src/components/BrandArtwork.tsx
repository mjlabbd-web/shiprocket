import { useEffect, useState } from 'react';
import { Camera, Cpu, ShieldCheck, Smartphone, Sparkles, Zap } from 'lucide-react';

/**
 * Custom Drax ribbon logo matching the Investment Plans cards screenshot.
 */
export function DraxPlanLogo() {
  return (
    <div className="flex items-end select-none shrink-0" aria-label="drax logo">
      <svg
        width="88"
        height="72"
        viewBox="0 0 110 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="draxLoopLeft" x1="12" y1="6" x2="36" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id="draxLoopTop" x1="18" y1="10" x2="62" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id="draxDropBottom" x1="14" y1="42" x2="28" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        {/* Top teal-emerald loop */}
        <path
          d="M22 44 C10 20, 26 4, 48 16 C64 25, 58 44, 34 45 C26 45.5, 23 45, 22 44Z"
          stroke="url(#draxLoopTop)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Left vertical curve down to drop loop */}
        <path
          d="M20 18 C14 38, 12 60, 18 72 C24 81, 35 76, 36 63 C37 52, 30 45, 22 44"
          stroke="url(#draxLoopLeft)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tiny inner highlight */}
        <path
          d="M23 45 C28 45, 34 44, 42 39"
          stroke="url(#draxDropBottom)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Wordmark "dra" */}
        <text
          x="39"
          y="74"
          fill="#111827"
          fontSize="36"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-1.5"
        >
          dra
        </text>
      </svg>
    </div>
  );
}

/**
 * Custom 3D-styled piggy bank with dollar bill, green arrow & coins
 * matching the Team / Commission Bonus screenshot.
 */
export function PiggyBankArtwork() {
  return (
    <svg
      width="172"
      height="136"
      viewBox="0 0 200 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto drop-shadow-[0_14px_24px_rgba(12,35,120,0.32)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="pigBody" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#A5C8FF" />
          <stop offset="50%" stopColor="#6D9BFF" />
          <stop offset="100%" stopColor="#3B6CEE" />
        </radialGradient>
        <linearGradient id="pigSnout" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B8D4FF" />
          <stop offset="100%" stopColor="#5C8DF8" />
        </linearGradient>
        <linearGradient id="greenArrow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id="goldCoin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="dollarBill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="95" cy="136" rx="68" ry="9" fill="#1E3A8A" fillOpacity="0.28" />

      {/* Flying dollar bill entering slot */}
      <g transform="translate(88 10) rotate(12)">
        <rect x="0" y="0" width="20" height="44" rx="3" fill="url(#dollarBill)" />
        <rect x="3" y="4" width="14" height="36" rx="2" stroke="#DCFCE7" strokeWidth="1.2" fill="none" />
        <circle cx="10" cy="22" r="5" fill="#15803D" fillOpacity="0.45" />
        <text x="10" y="25.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">৳</text>
      </g>

      {/* Upward green arrow */}
      <g transform="translate(132 54)">
        <path
          d="M18 0 L34 20 H24 V60 H12 V20 H2 L18 0Z"
          fill="url(#greenArrow)"
        />
        <rect x="12" y="63" width="12" height="5" rx="2" fill="#4ADE80" fillOpacity="0.9" />
      </g>

      {/* Tail curl */}
      <path
        d="M126 92 C136 88, 141 96, 134 103 C128 108, 133 114, 141 112"
        stroke="#8AB8FF"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Back legs */}
      <rect x="64" y="114" width="14" height="19" rx="7" fill="#3662DF" />
      <rect x="98" y="114" width="14" height="19" rx="7" fill="#3662DF" />

      {/* Ear back */}
      <path d="M74 60 L82 40 L96 58 Z" fill="#5D8EF9" />

      {/* Main piggy body */}
      <ellipse cx="86" cy="92" rx="46" ry="38" fill="url(#pigBody)" />

      {/* Coin slot */}
      <rect x="81" y="55" width="24" height="5.5" rx="2.75" fill="#1E3A8A" />

      {/* Soft glossy highlight */}
      <ellipse cx="74" cy="74" rx="18" ry="10" fill="#FFFFFF" fillOpacity="0.22" transform="rotate(-18 74 74)" />

      {/* Front ear */}
      <path d="M63 63 L55 44 L77 56 Z" fill="#7CA8FF" />
      <path d="M63 60 L58 49 L71 57 Z" fill="#B6D3FF" fillOpacity="0.7" />

      {/* Front legs */}
      <rect x="55" y="116" width="15" height="20" rx="7.5" fill="#4E80F7" />
      <rect x="92" y="116" width="15" height="20" rx="7.5" fill="#4E80F7" />

      {/* Snout */}
      <ellipse cx="42" cy="96" rx="14" ry="11" fill="url(#pigSnout)" />
      <circle cx="38" cy="96" r="2.2" fill="#1E3A8A" fillOpacity="0.75" />
      <circle cx="46" cy="96" r="2.2" fill="#1E3A8A" fillOpacity="0.75" />

      {/* Eye */}
      <circle cx="58" cy="80" r="3.4" fill="#0F172A" />
      <circle cx="59.2" cy="78.8" r="1.1" fill="#FFFFFF" />

      {/* Gold coin stack right */}
      <g transform="translate(128 110)">
        <ellipse cx="26" cy="24" rx="15" ry="5.5" fill="#B45309" />
        <rect x="11" y="19" width="30" height="5" fill="#F59E0B" />
        <ellipse cx="26" cy="19" rx="15" ry="5.5" fill="url(#goldCoin)" />
        <rect x="11" y="13" width="30" height="6" fill="#D97706" />
        <ellipse cx="26" cy="13" rx="15" ry="5.5" fill="url(#goldCoin)" />
        <rect x="11" y="7" width="30" height="6" fill="#F59E0B" />
        <ellipse cx="26" cy="7" rx="15" ry="5.5" fill="#FDE047" />
      </g>

      {/* Standing gold coin with B */}
      <g transform="translate(113 114)">
        <circle cx="14" cy="14" r="14" fill="url(#goldCoin)" />
        <circle cx="14" cy="14" r="10.5" stroke="#FEF08A" strokeWidth="1.4" fill="none" />
        <text x="14" y="18.5" textAnchor="middle" fill="#92400E" fontSize="13" fontWeight="800">B</text>
      </g>
    </svg>
  );
}

/**
 * Crisp Samsung Galaxy S24 Ultra promotional banner matching Dashboard screenshot.
 */
export function GalaxyPromoBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#072B8A] via-[#1354D8] to-[#DCEBFF] shadow-[0_10px_28px_rgba(19,84,216,0.2)] cursor-pointer transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
    >
      {/* Dynamic blue light streaks */}
      <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#38BDF8]/25 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 right-24 w-48 h-48 rounded-full bg-[#60A5FA]/35 blur-2xl" />
      <div className="pointer-events-none absolute top-0 right-0 w-[44%] h-full bg-gradient-to-l from-white/95 via-white/80 to-transparent" />

      <div className="relative z-10 grid grid-cols-12 items-center gap-2 px-4 py-4 sm:px-6 sm:py-5 min-h-[172px] sm:min-h-[205px]">
        {/* Left marketing text */}
        <div className="col-span-6 sm:col-span-5 flex flex-col justify-between h-full">
          <div>
            <div className="text-[11px] font-extrabold tracking-[0.18em] text-white/95">
              SAMSUNG
            </div>
            <div className="mt-1 leading-[1.02]">
              <div className="text-[24px] sm:text-[32px] font-extrabold text-white tracking-tight">
                Galaxy
              </div>
              <div className="text-[22px] sm:text-[28px] font-extrabold text-[#93C5FD] tracking-tight drop-shadow-[0_1px_4px_rgba(15,23,42,0.25)]">
                S24 Ultra
              </div>
            </div>
            <p className="mt-1.5 text-[10px] sm:text-xs font-semibold text-white/95">
              Bigger Vision. Greater Power.
            </p>
            <p className="text-[9px] sm:text-[11px] text-white/75 leading-tight">
              The ultimate smartphone experience.
            </p>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <div className="rounded-lg bg-white/95 px-1.5 py-1.5 text-slate-900 shadow-sm">
              <Camera className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <div className="mt-0.5 text-[7.5px] sm:text-[9px] font-bold leading-tight">200MP</div>
              <div className="text-[6.5px] sm:text-[8px] text-slate-500 leading-tight truncate">AI Camera</div>
            </div>
            <div className="rounded-lg bg-white/95 px-1.5 py-1.5 text-slate-900 shadow-sm">
              <Cpu className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <div className="mt-0.5 text-[7.5px] sm:text-[9px] font-bold leading-tight">Snapdragon</div>
              <div className="text-[6.5px] sm:text-[8px] text-slate-500 leading-tight truncate">8 Gen 3</div>
            </div>
            <div className="rounded-lg bg-white/95 px-1.5 py-1.5 text-slate-900 shadow-sm">
              <Smartphone className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <div className="mt-0.5 text-[7.5px] sm:text-[9px] font-bold leading-tight">6.8" AMOLED</div>
              <div className="text-[6.5px] sm:text-[8px] text-slate-500 leading-tight truncate">120Hz 2X</div>
            </div>
          </div>
        </div>

        {/* Center-right dual phone render */}
        <div className="col-span-6 sm:col-span-7 flex items-center justify-end gap-2 sm:gap-4 relative">
          <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-[#0F2C6B] absolute -top-2 right-0">
            <span>Galaxy AI is here</span>
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
          </div>
          <div className="flex sm:hidden items-center gap-0.5 text-[9px] font-bold text-[#0F2C6B] absolute -top-2.5 right-0 leading-tight text-right">
            <span>Galaxy<br />AI is here</span>
            <Sparkles className="w-3 h-3 text-[#2563EB] shrink-0" />
          </div>

          {/* Stylus S-Pen */}
          <div className="hidden xs:block w-1.5 h-24 rounded-full bg-gradient-to-b from-slate-600 via-slate-800 to-slate-500 rotate-[6deg] shadow-md translate-y-4" />

          {/* Rear titanium phone */}
          <div className="w-[54px] sm:w-[70px] h-[112px] sm:h-[140px] rounded-[9px] bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8] border border-white/80 shadow-xl p-2 flex flex-col justify-between rotate-[-3deg] translate-y-2 shrink-0">
            <div className="grid grid-cols-2 gap-1 w-9">
              <span className="w-3.5 h-3.5 rounded-full bg-slate-900 ring-1 ring-slate-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 ring-1 ring-slate-400 self-center" />
              <span className="w-3.5 h-3.5 rounded-full bg-slate-900 ring-1 ring-slate-400" />
              <span className="w-2 h-2 rounded-full bg-slate-700 self-center" />
              <span className="w-3.5 h-3.5 rounded-full bg-slate-900 ring-1 ring-slate-400" />
            </div>
            <div className="text-[6px] font-bold tracking-widest text-slate-500 text-center">
              SAMSUNG
            </div>
          </div>

          {/* Front display phone */}
          <div className="w-[64px] sm:w-[82px] h-[126px] sm:h-[154px] rounded-[10px] bg-slate-950 p-[3px] shadow-2xl rotate-[2deg] shrink-0">
            <div className="w-full h-full rounded-[7px] bg-gradient-to-br from-[#1E3A8A] via-[#3B82F6] to-[#E0F2FE] p-2 flex flex-col justify-between text-white relative overflow-hidden">
              <div className="absolute -right-4 top-8 w-16 h-16 rounded-full bg-white/30 blur-md" />
              <div className="relative">
                <div className="text-[12px] sm:text-[15px] font-bold leading-none tabular-nums">10:08</div>
                <div className="text-[6px] sm:text-[7px] text-white/80 mt-0.5">Wed, Jan 17</div>
              </div>
              <div className="relative text-center">
                <div className="text-[8px] sm:text-[10px] font-bold leading-tight drop-shadow">
                  Galaxy<br />S24 Ultra
                </div>
              </div>
            </div>
          </div>

          {/* Feature icon column */}
          <div className="hidden md:flex flex-col gap-2 shrink-0 pl-1">
            <div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-700">
              <span className="w-6 h-6 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center">
                <Sparkles className="w-3 h-3" />
              </span>
              <span>AI Powered<br />Camera</span>
            </div>
            <div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-700">
              <span className="w-6 h-6 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center">
                <ShieldCheck className="w-3 h-3" />
              </span>
              <span>Enhanced<br />Security</span>
            </div>
            <div className="flex items-center gap-1.5 text-[9px] font-semibold text-slate-700">
              <span className="w-6 h-6 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center">
                <Zap className="w-3 h-3" />
              </span>
              <span>Super Fast<br />Charge</span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

const PROMO_SLIDES = [
  {
    src: '/src/assets/images/promo_banner_warehouse_1798143205320.jpg',
    alt: 'Smart logistics warehouse operations banner',
  },
  {
    src: '/src/assets/images/promo_banner_delivery_1798143205097.jpg',
    alt: 'Express cargo delivery network banner',
  },
  {
    src: '/src/assets/images/promo_banner_network_1798143204091.jpg',
    alt: 'Global shipping and growth network banner',
  },
];

/**
 * Auto-sliding 3-banner carousel rotating every 3 seconds.
 */
export function PromoBannerSlider({ onClick }: { onClick?: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-[20px] shadow-[0_10px_28px_rgba(19,84,216,0.16)] bg-[#0A2D7C]">
      <button
        type="button"
        onClick={onClick}
        aria-label="Explore investment plans"
        className="relative block w-full aspect-[16/7.5] sm:aspect-[16/6.2] cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
      >
        <div
          className="flex w-full h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {PROMO_SLIDES.map((slide) => (
            <div key={slide.src} className="w-full h-full shrink-0 relative">
              <img
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}
        </div>
      </button>

      {/* Slide indicator dots */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
        {PROMO_SLIDES.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show banner ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? 'w-5 bg-white shadow-sm'
                : 'w-2 bg-white/55 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

