import { CreditCard, Home, LogIn, Star, User, Users } from 'lucide-react';
import type { AppPage } from '../types';

interface NavigationProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

/**
 * Desktop top navigation bar keeping the exact same 5 destinations + Sign In button.
 */
export function DesktopTopNav({ currentPage, onNavigate }: NavigationProps) {
  const navItems: { id: AppPage; label: string }[] = [
    { id: 'dashboard', label: 'হোম' },
    { id: 'invest', label: 'ইনভেস্ট' },
    { id: 'recharge', label: 'ডিপোজিট' },
    { id: 'team', label: 'টিম' },
    { id: 'profile', label: 'প্রোফাইল' },
  ];

  const isNavActive = (id: AppPage) =>
    currentPage === id ||
    (id === 'invest' && currentPage === 'active-products') ||
    (id === 'profile' &&
      (currentPage === 'history' ||
        currentPage === 'deposit-history' ||
        currentPage === 'withdraw-history' ||
        currentPage === 'bonus-history'));

  return (
    <header className="hidden md:flex sticky top-0 z-40 items-center justify-between gap-8 px-8 h-[68px] bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-2.5 text-[22px] font-extrabold tracking-[-0.03em] text-[#1046BF] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <img
          src="/src/assets/images/shiprocket_logo_1798141920434.jpg"
          alt="shiprocket logo"
          referrerPolicy="no-referrer"
          className="w-9 h-9 rounded-full object-contain bg-white border border-slate-100 shadow-xs p-0.5 shrink-0"
        />
        <span>shiprocket</span>
      </button>

      <nav className="flex items-center gap-7 text-[15px] font-semibold">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isNavActive(item.id)
                ? 'text-[#2160E8]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
            {isNavActive(item.id) && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#2160E8]" />
            )}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#2160E8] hover:bg-[#1952CC] text-white text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>লগইন</span>
        </button>
      </div>
    </header>
  );
}

/**
 * Mobile fixed bottom navigation dock
 */
export function MobileBottomNav({ currentPage, onNavigate }: NavigationProps) {
  const isDashboard = currentPage === 'dashboard';
  const isInvest = currentPage === 'invest' || currentPage === 'active-products';
  const isRecharge = currentPage === 'recharge' || currentPage === 'withdraw';
  const isTeam = currentPage === 'team';
  const isProfile =
    currentPage === 'profile' ||
    currentPage === 'history' ||
    currentPage === 'deposit-history' ||
    currentPage === 'withdraw-history' ||
    currentPage === 'bonus-history';

  return (
    <nav
      aria-label="প্রধান মেনু"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-[20px] shadow-nav-dock border-t border-slate-100 pb-safe"
    >
      <div className="grid grid-cols-5 items-end h-[66px] px-1">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-colors ${
            isDashboard ? 'text-[#246BFD]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-[22px] h-[22px]" strokeWidth={isDashboard ? 2.4 : 1.9} />
          <span className={`text-[11.5px] leading-none whitespace-nowrap ${isDashboard ? 'font-bold' : 'font-medium'}`}>
            হোম
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('invest')}
          className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-colors ${
            isInvest ? 'text-[#246BFD]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Star className="w-[22px] h-[22px]" strokeWidth={isInvest ? 2.4 : 1.9} />
          <span className={`text-[11.5px] leading-none whitespace-nowrap ${isInvest ? 'font-bold' : 'font-medium'}`}>
            ইনভেস্ট
          </span>
        </button>

        {/* Center elevated blue rounded-square wallet button */}
        <div className="flex flex-col items-center justify-start h-full">
          <button
            type="button"
            onClick={() => onNavigate('recharge')}
            aria-label="ডিপোজিট"
            className={`-mt-4 w-[54px] h-[54px] rounded-[16px] flex items-center justify-center text-white border-[4px] border-[#F4F7FC] shadow-[0_8px_20px_rgba(36,107,253,0.42)] transition-transform active:scale-95 cursor-pointer ${
              isRecharge ? 'bg-[#174EDB]' : 'bg-[#246BFD]'
            }`}
          >
            <CreditCard className="w-[23px] h-[23px]" strokeWidth={2.1} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('team')}
          className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-colors ${
            isTeam ? 'text-[#246BFD]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Users className="w-[22px] h-[22px]" strokeWidth={isTeam ? 2.4 : 1.9} />
          <span className={`text-[11.5px] leading-none whitespace-nowrap ${isTeam ? 'font-bold' : 'font-medium'}`}>
            টিম
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center h-full gap-1 cursor-pointer transition-colors ${
            isProfile ? 'text-[#246BFD]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className="w-[22px] h-[22px]" strokeWidth={isProfile ? 2.4 : 1.9} />
          <span className={`text-[11.5px] leading-none whitespace-nowrap ${isProfile ? 'font-bold' : 'font-medium'}`}>
            প্রোফাইল
          </span>
        </button>
      </div>
    </nav>
  );
}
