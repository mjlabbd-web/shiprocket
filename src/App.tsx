import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminPanelView } from './components/AdminPanelView';
import { AuthView } from './components/AuthView';
import { DesktopTopNav, MobileBottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { InvestView } from './components/InvestView';
import { ActiveProductsView, HistoryView, ProfileView } from './components/ProfileView';
import { QuickModals, type QuickModalType } from './components/QuickModals';
import { RechargeView } from './components/RechargeView';
import { SupportChatView } from './components/SupportChatView';
import { TeamView } from './components/TeamView';
import { WelcomePopup } from './components/WelcomePopup';
import { WithdrawView } from './components/WithdrawView';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_BANNERS,
  DEFAULT_DEPOSIT_METHODS,
  INVESTMENT_PLANS,
} from './data/plans';
import {
  apiAdminAction,
  apiAdminLogin,
  apiAdminLogout,
  apiAdminSetup,
  apiAdminStatus,
  apiAdminVisitUser,
  apiFetchAdminStore,
  apiFetchConfig,
  apiLogin,
  apiRegister,
  apiUserAction,
  apiUserSync,
  subscribeRealtimePing,
  type AdminStatusResponse,
  type RuntimeConfig,
  type UserSyncResponse,
} from './lib/supabaseSync';
import type {
  AdminSettings,
  AppPage,
  BankCard,
  BannerSlide,
  ChatMessage,
  DepositMethodConfig,
  DepositRequest,
  InvestmentPlan,
  UserState,
  WithdrawRequest,
} from './types';

const SYNC_CHANNEL = 'shiprocket_live_ping_v4';

const getTodayKey = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const getDayDiff = (fromDateStr: string, toDateStr: string): number => {
  const from = new Date(`${fromDateStr}T00:00:00Z`).getTime();
  const to = new Date(`${toDateStr}T00:00:00Z`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
};

const checkIsAdminRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#/admin' ||
    hash.startsWith('#/admin/')
  );
};

interface AdminDataState {
  users: UserState[];
  depositRequests: DepositRequest[];
  withdrawRequests: WithdrawRequest[];
  depositMethods: DepositMethodConfig[];
  plans: InvestmentPlan[];
  banners: BannerSlide[];
  chatMessages: ChatMessage[];
  settings: AdminSettings;
  updatedAt: number;
  supabaseError: string | null;
}

const EMPTY_ADMIN_DATA: AdminDataState = {
  users: [],
  depositRequests: [],
  withdrawRequests: [],
  depositMethods: DEFAULT_DEPOSIT_METHODS,
  plans: INVESTMENT_PLANS,
  banners: DEFAULT_BANNERS,
  chatMessages: [],
  settings: DEFAULT_ADMIN_SETTINGS,
  updatedAt: 0,
  supabaseError: null,
};

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);
  const [runtimeConfig, setRuntimeConfig] = useState<RuntimeConfig | null>(null);

  // Auth tokens kept strictly in JS memory (never localStorage / sessionStorage)
  const [userToken, setUserToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse>({
    configured: true,
    envOverride: false,
    authenticated: false,
    supabaseConnected: false,
    supabaseError: null,
  });
  const [adminStatusLoaded, setAdminStatusLoaded] = useState(false);

  // User panel synced state
  const [currentUser, setCurrentUser] = useState<UserState | null>(null);
  const [userChatMessages, setUserChatMessages] = useState<ChatMessage[]>([]);
  const [publicDeposits, setPublicDeposits] = useState<DepositRequest[]>([]);
  const [publicWithdraws, setPublicWithdraws] = useState<WithdrawRequest[]>([]);
  const [plans, setPlans] = useState<InvestmentPlan[]>(INVESTMENT_PLANS);
  const [banners, setBanners] = useState<BannerSlide[]>(DEFAULT_BANNERS);
  const [depositMethods, setDepositMethods] = useState<DepositMethodConfig[]>(DEFAULT_DEPOSIT_METHODS);
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_ADMIN_SETTINGS);
  const [userUpdatedAt, setUserUpdatedAt] = useState<number>(0);

  // Admin panel synced state
  const [adminData, setAdminData] = useState<AdminDataState>(EMPTY_ADMIN_DATA);

  const [visitingFromAdmin, setVisitingFromAdmin] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [activeModal, setActiveModal] = useState<QuickModalType>(null);
  const [showWelcomePopup, setShowWelcomePopup] = useState<boolean>(true);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const userUpdatedAtRef = useRef(0);
  const adminUpdatedAtRef = useRef(0);

  useEffect(() => {
    userUpdatedAtRef.current = userUpdatedAt;
  }, [userUpdatedAt]);

  useEffect(() => {
    adminUpdatedAtRef.current = adminData.updatedAt;
  }, [adminData.updatedAt]);

  const applyUserSync = useCallback((res: UserSyncResponse) => {
    if (res.unchanged) return;
    if (res.user) setCurrentUser(res.user);
    if (res.chatMessages) setUserChatMessages(res.chatMessages);
    if (res.depositRequests) setPublicDeposits(res.depositRequests);
    if (res.withdrawRequests) setPublicWithdraws(res.withdrawRequests);
    if (res.plans && res.plans.length > 0) setPlans(res.plans);
    if (res.banners && res.banners.length > 0) setBanners(res.banners);
    if (res.depositMethods && res.depositMethods.length > 0) setDepositMethods(res.depositMethods);
    if (res.settings) setSettings({ ...DEFAULT_ADMIN_SETTINGS, ...res.settings });
    if (typeof res.updatedAt === 'number') setUserUpdatedAt(res.updatedAt);
  }, []);

  const broadcastPing = useCallback(() => {
    try {
      channelRef.current?.postMessage({ ts: Date.now() });
    } catch {
      // ignore
    }
  }, []);

  const refreshAdminStore = useCallback(
    async (token: string, useSince = false) => {
      try {
        const res = await apiFetchAdminStore(token, useSince ? adminUpdatedAtRef.current : undefined);
        if (res.unchanged) return;
        setAdminData({
          users: res.users || [],
          depositRequests: res.depositRequests || [],
          withdrawRequests: res.withdrawRequests || [],
          depositMethods: res.depositMethods && res.depositMethods.length > 0 ? res.depositMethods : DEFAULT_DEPOSIT_METHODS,
          plans: res.plans && res.plans.length > 0 ? res.plans : INVESTMENT_PLANS,
          banners: res.banners && res.banners.length > 0 ? res.banners : DEFAULT_BANNERS,
          chatMessages: res.chatMessages || [],
          settings: { ...DEFAULT_ADMIN_SETTINGS, ...(res.settings || {}) },
          updatedAt: res.updatedAt || Date.now(),
          supabaseError: res.supabaseError || null,
        });
      } catch (err) {
        if (err instanceof Error && err.message.toLowerCase().includes('unauthorized')) {
          setAdminToken(null);
        }
      }
    },
    []
  );

  const refreshUserSync = useCallback(
    async (token: string, useSince = false) => {
      try {
        const res = await apiUserSync(token, useSince ? userUpdatedAtRef.current : undefined);
        applyUserSync(res);
      } catch (err) {
        if (err instanceof Error && err.message.toLowerCase().includes('unauthorized')) {
          setUserToken(null);
          setCurrentUser(null);
        }
      }
    },
    [applyUserSync]
  );

  // Sync URL routing (/ and /admin)
  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Load runtime server/worker Supabase config on mount
  useEffect(() => {
    void apiFetchConfig().then((cfg) => {
      setRuntimeConfig(cfg);
    });
  }, []);

  // Check admin auth status whenever entering /admin or config changes
  useEffect(() => {
    if (!isAdminRoute) return;
    let active = true;
    void apiAdminStatus(adminToken)
      .then((status) => {
        if (!active) return;
        setAdminStatus(status);
        setAdminStatusLoaded(true);
        if (status.authenticated && adminToken) {
          void refreshAdminStore(adminToken, false);
        }
      })
      .catch(() => {
        if (!active) return;
        setAdminStatusLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isAdminRoute, adminToken, refreshAdminStore]);

  // Real-time sync: BroadcastChannel + Supabase Realtime + 2.5s server/worker poll
  useEffect(() => {
    const triggerRefresh = () => {
      if (adminToken) void refreshAdminStore(adminToken, true);
      if (userToken) void refreshUserSync(userToken, true);
    };

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const bc = new BroadcastChannel(SYNC_CHANNEL);
      channelRef.current = bc;
      bc.onmessage = triggerRefresh;
    }

    const unsubSupabase = subscribeRealtimePing(runtimeConfig, triggerRefresh);
    const interval = window.setInterval(triggerRefresh, 2500);

    return () => {
      window.clearInterval(interval);
      unsubSupabase();
      channelRef.current?.close();
    };
  }, [runtimeConfig, adminToken, userToken, refreshAdminStore, refreshUserSync]);

  const goToPath = (path: '/' | '/admin') => {
    if (typeof window !== 'undefined') {
      try {
        window.history.pushState({}, '', path);
      } catch {
        window.location.hash = path === '/admin' ? '#/admin' : '';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsAdminRoute(path === '/admin');
  };

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    if (page === 'dashboard') {
      setShowWelcomePopup(true);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // User Auth (Registration default, Login supported)
  const handleUserAuth = async (
    mode: 'signin' | 'signup',
    cleanedPhone: string,
    password: string,
    inviteCode?: string
  ) => {
    const res =
      mode === 'signup'
        ? await apiRegister(cleanedPhone, password, inviteCode)
        : await apiLogin(cleanedPhone, password);
    setUserToken(res.token);
    applyUserSync(res);
    setVisitingFromAdmin(false);
    setCurrentPage('dashboard');
    setShowWelcomePopup(true);
    broadcastPing();
  };

  const handleUserSignOut = () => {
    setUserToken(null);
    setCurrentUser(null);
    setUserChatMessages([]);
    setVisitingFromAdmin(false);
    setCurrentPage('dashboard');
  };

  const runUserAction = async (action: string, payload: Record<string, unknown> = {}) => {
    if (!userToken) return false;
    try {
      const res = await apiUserAction(userToken, action, payload);
      applyUserSync(res);
      broadcastPing();
      return true;
    } catch {
      return false;
    }
  };

  // Admin Auth Handlers
  const handleAdminSetup = async (password: string) => {
    const res = await apiAdminSetup(password);
    setAdminToken(res.token);
    setAdminStatus((prev) => ({ ...prev, configured: true, authenticated: true }));
    await refreshAdminStore(res.token, false);
  };

  const handleAdminLogin = async (password: string) => {
    const res = await apiAdminLogin(password);
    setAdminToken(res.token);
    setAdminStatus((prev) => ({ ...prev, authenticated: true }));
    await refreshAdminStore(res.token, false);
  };

  const handleAdminLogout = () => {
    void apiAdminLogout().catch(() => {});
    setAdminToken(null);
    setAdminData(EMPTY_ADMIN_DATA);
    setAdminStatus((prev) => ({ ...prev, authenticated: false }));
  };

  const runAdminAction = async (action: string, payload: Record<string, unknown> = {}) => {
    if (!adminToken) return;
    try {
      const res = await apiAdminAction(adminToken, action, payload);
      setAdminData({
        users: res.users || [],
        depositRequests: res.depositRequests || [],
        withdrawRequests: res.withdrawRequests || [],
        depositMethods: res.depositMethods && res.depositMethods.length > 0 ? res.depositMethods : DEFAULT_DEPOSIT_METHODS,
        plans: res.plans && res.plans.length > 0 ? res.plans : INVESTMENT_PLANS,
        banners: res.banners && res.banners.length > 0 ? res.banners : DEFAULT_BANNERS,
        chatMessages: res.chatMessages || [],
        settings: { ...DEFAULT_ADMIN_SETTINGS, ...(res.settings || {}) },
        updatedAt: res.updatedAt || Date.now(),
        supabaseError: res.supabaseError || null,
      });
      broadcastPing();
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('unauthorized')) {
        setAdminToken(null);
      }
    }
  };

  const handleVisitUser = (userId: string) => {
    if (!adminToken) return;
    void apiAdminVisitUser(adminToken, userId)
      .then((res) => {
        setUserToken(res.token);
        applyUserSync(res);
        setVisitingFromAdmin(true);
        setCurrentPage('dashboard');
        goToPath('/');
      })
      .catch(() => {});
  };

  // --- ADMIN ROUTE (/admin) ---
  if (isAdminRoute) {
    if (!adminStatusLoaded) {
      return (
        <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center text-slate-500 text-[14px] font-medium">
          Checking admin access...
        </div>
      );
    }

    if (!adminToken) {
      return (
        <AdminAuthGate
          configured={adminStatus.configured}
          envOverride={adminStatus.envOverride}
          supabaseConnected={Boolean(adminStatus.supabaseConnected || runtimeConfig?.supabaseConnected)}
          supabaseError={adminStatus.supabaseError || runtimeConfig?.supabaseError || null}
          onLogin={handleAdminLogin}
          onSetup={handleAdminSetup}
          onOpenUserSite={() => goToPath('/')}
        />
      );
    }

    return (
      <AdminPanelView
        users={adminData.users}
        depositRequests={adminData.depositRequests}
        withdrawRequests={adminData.withdrawRequests}
        depositMethods={adminData.depositMethods}
        plans={adminData.plans}
        banners={adminData.banners}
        chatMessages={adminData.chatMessages}
        settings={adminData.settings}
        supabaseConnected={Boolean(adminStatus.supabaseConnected || runtimeConfig?.supabaseConnected)}
        supabaseError={adminData.supabaseError || runtimeConfig?.supabaseError || null}
        onApproveDeposit={(requestId) => void runAdminAction('approveDeposit', { requestId })}
        onRejectDeposit={(requestId) => void runAdminAction('rejectDeposit', { requestId })}
        onApproveWithdraw={(requestId) => void runAdminAction('approveWithdraw', { requestId })}
        onRejectWithdraw={(requestId) => void runAdminAction('rejectWithdraw', { requestId })}
        onAdjustBalance={(userId, delta, note) => void runAdminAction('adjustBalance', { userId, delta, note })}
        onVisitUser={handleVisitUser}
        onAdminReply={(userId, text) => void runAdminAction('adminReply', { userId, text })}
        onSaveDepositMethods={(next) => void runAdminAction('saveDepositMethods', { depositMethods: next })}
        onSavePlans={(next) => void runAdminAction('savePlans', { plans: next })}
        onSaveBanners={(next) => void runAdminAction('saveBanners', { banners: next })}
        onSaveSettings={(next) => void runAdminAction('saveSettings', { settings: next })}
        onOpenUserSite={() => goToPath('/')}
        onLogout={handleAdminLogout}
      />
    );
  }

  // --- USER ROUTE (/) — Hard gate: everyone MUST register/sign in first ---
  if (!userToken || !currentUser) {
    return <AuthView onAuth={handleUserAuth} />;
  }

  const todayKey = getTodayKey();
  const missedCheckIn =
    currentUser.lastCheckInDate !== null && getDayDiff(currentUser.lastCheckInDate, todayKey) > 1;
  const effectiveCheckedInDays = missedCheckIn ? [] : currentUser.checkedInDays;
  const activePlanTotal = currentUser.activeInvestments.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#0F172A]">
      {visitingFromAdmin && (
        <div className="sticky top-0 z-50 bg-[#0A2D7C] text-white px-4 py-2 flex items-center justify-between gap-2 text-[12.5px]">
          <span className="truncate font-medium">
            দেখছেন অ্যাকাউন্ট: <strong className="tabular-nums">{currentUser.phone}</strong> (ID: <span className="tabular-nums">{currentUser.userId}</span>)
          </span>
          <button
            type="button"
            onClick={() => {
              setVisitingFromAdmin(false);
              goToPath('/admin');
            }}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-[8px] bg-white text-[#0A2D7C] font-bold whitespace-nowrap cursor-pointer shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>অ্যাডমিনে ফিরুন</span>
          </button>
        </div>
      )}

      <DesktopTopNav currentPage={currentPage} onNavigate={navigate} />

      <main className="mx-auto w-full max-w-5xl md:px-6 md:pt-6">
        {currentPage === 'dashboard' && (
          <DashboardView
            balance={currentUser.balance}
            activePlanTotal={activePlanTotal}
            banners={banners}
            plans={plans}
            activeInvestments={currentUser.activeInvestments}
            onInvest={(plan) => {
              if (plan.price > currentUser.balance) return false;
              void runUserAction('invest', { planId: plan.id });
              return true;
            }}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
            onSyncNow={() => {
              if (userToken) void refreshUserSync(userToken, false);
            }}
          />
        )}

        {currentPage === 'invest' && (
          <InvestView
            balance={currentUser.balance}
            plans={plans}
            activeInvestments={currentUser.activeInvestments}
            onInvest={(plan) => {
              if (plan.price > currentUser.balance) return false;
              void runUserAction('invest', { planId: plan.id });
              return true;
            }}
            onGoRecharge={() => navigate('recharge')}
            onViewActive={() => navigate('active-products')}
            onSyncNow={() => {
              if (userToken) void refreshUserSync(userToken, false);
            }}
          />
        )}

        {currentPage === 'recharge' && (
          <RechargeView
            balance={currentUser.balance}
            depositMethods={depositMethods}
            depositRequests={publicDeposits}
            minDeposit={settings.minDeposit}
            onBack={() => navigate('dashboard')}
            onHistory={() => navigate('deposit-history')}
            onDeposit={(amount, method, trxId, senderNumber) => {
              void runUserAction('deposit', { amount, method, trxId, senderNumber });
            }}
          />
        )}

        {currentPage === 'withdraw' && (
          <WithdrawView
            balance={currentUser.balance}
            hasApprovedDeposit={currentUser.hasApprovedDeposit}
            bankCard={currentUser.bankCard}
            withdrawRequests={publicWithdraws}
            minWithdraw={settings.minWithdraw}
            onBack={() => navigate('dashboard')}
            onGoDeposit={() => navigate('recharge')}
            onHistory={() => navigate('withdraw-history')}
            onSaveBankCard={(bankCard: BankCard) => {
              void runUserAction('saveBankCard', { ...bankCard });
            }}
            onWithdraw={(amount) => {
              if (!currentUser.hasApprovedDeposit || !currentUser.bankCard || amount > currentUser.balance) {
                return false;
              }
              void runUserAction('withdraw', { amount });
              return true;
            }}
          />
        )}

        {currentPage === 'team' && (
          <TeamView
            inviteCode={currentUser.inviteCode}
            commissionBonus={currentUser.commissionBonus}
            todayBonus={currentUser.todayBonusDate === todayKey ? currentUser.todayBonus : 0}
            totalPromotions={currentUser.totalPromotions}
            level1Rate={settings.level1Rate}
            level2Rate={settings.level2Rate}
            level3Rate={settings.level3Rate}
            level1Members={currentUser.level1Members}
            level2Members={currentUser.level2Members}
            level3Members={currentUser.level3Members}
            level1Deposit={currentUser.level1Deposit}
            level2Deposit={currentUser.level2Deposit}
            level3Deposit={currentUser.level3Deposit}
            level1Earned={currentUser.level1Earned}
            level2Earned={currentUser.level2Earned}
            level3Earned={currentUser.level3Earned}
          />
        )}

        {currentPage === 'profile' && (
          <ProfileView
            phone={currentUser.phone}
            userId={currentUser.userId}
            balance={currentUser.balance}
            commissionBonus={currentUser.commissionBonus}
            activePlanTotal={activePlanTotal}
            activeCount={currentUser.activeInvestments.length}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
            onSignOut={handleUserSignOut}
          />
        )}

        {currentPage === 'active-products' && (
          <ActiveProductsView
            investments={currentUser.activeInvestments}
            onBack={() => navigate('invest')}
            onExplorePlans={() => navigate('invest')}
            onSyncNow={() => {
              if (userToken) void refreshUserSync(userToken, false);
            }}
          />
        )}

        {(currentPage === 'history' ||
          currentPage === 'deposit-history' ||
          currentPage === 'withdraw-history' ||
          currentPage === 'bonus-history') && (
          <HistoryView
            mode={
              currentPage === 'deposit-history'
                ? 'deposit'
                : currentPage === 'withdraw-history'
                  ? 'withdraw'
                  : currentPage === 'bonus-history'
                    ? 'bonus'
                    : 'all'
            }
            transactions={currentUser.transactions}
            onBack={() => navigate('profile')}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'support' && (
          <SupportChatView
            messages={userChatMessages}
            onBack={() => navigate('dashboard')}
            onSendMessage={(text) => {
              void runUserAction('sendMessage', { text });
            }}
          />
        )}
      </main>

      <MobileBottomNav currentPage={currentPage} onNavigate={navigate} />

      <QuickModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        checkedInDays={effectiveCheckedInDays}
        hasCheckedInToday={currentUser.lastCheckInDate === todayKey}
        onCheckIn={() => {
          void runUserAction('checkIn');
        }}
        claimedTasks={currentUser.claimedTasks}
        hasApprovedDeposit={currentUser.hasApprovedDeposit}
        totalReferrals={currentUser.level1Members}
        onClaimTask={(taskId) => {
          void runUserAction('claimTask', { taskId });
        }}
        hasSpunToday={currentUser.lastSpinDate === todayKey}
        onSpinWin={(reward) => {
          void runUserAction('spin', { reward });
        }}
        inviteCode={currentUser.inviteCode}
        telegramLink={settings.telegramLink}
        siteNotice={settings.siteNotice}
      />

      <WelcomePopup
        open={showWelcomePopup && !visitingFromAdmin}
        telegramLink={settings.telegramLink}
        onClose={() => setShowWelcomePopup(false)}
      />
    </div>
  );
}
