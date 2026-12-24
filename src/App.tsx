import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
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
import { WithdrawView } from './components/WithdrawView';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_BANNERS,
  DEFAULT_DEPOSIT_METHODS,
  INVESTMENT_PLANS,
  REGISTRATION_BONUS,
} from './data/plans';
import {
  fetchRemoteStore,
  isSupabaseConfigured,
  pushRemoteStore,
  subscribeRemoteStore,
} from './lib/supabaseSync';
import type {
  AdminSettings,
  AppPage,
  BankCard,
  BannerSlide,
  DepositMethodConfig,
  InvestmentPlan,
  PlatformStore,
  TransactionRecord,
  UserState,
} from './types';

const STORE_KEY = 'drax_shiprocket_store_v3';
const SYNC_CHANNEL = 'shiprocket_live_sync_v3';

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const getDayDiff = (fromDateStr: string, toDateStr: string): number => {
  const from = new Date(`${fromDateStr}T00:00:00Z`).getTime();
  const to = new Date(`${toDateStr}T00:00:00Z`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
};

const formatTimestamp = () =>
  new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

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

const createNewUser = (
  phone = '+880 1700000000',
  userId = '804219',
  inviteCode = 'SR8042',
  referredBy?: string,
  giveBonus = true
): UserState => ({
  isLoggedIn: true,
  phone,
  userId,
  inviteCode,
  referredBy,
  balance: giveBonus ? REGISTRATION_BONUS : 0,
  commissionBonus: 0,
  todayBonus: 0,
  todayBonusDate: getTodayKey(),
  totalPromotions: 0,
  level1Members: 0,
  level2Members: 0,
  level3Members: 0,
  level1Deposit: 0,
  level2Deposit: 0,
  level3Deposit: 0,
  level1Earned: 0,
  level2Earned: 0,
  level3Earned: 0,
  hasApprovedDeposit: false,
  activeInvestments: [],
  transactions: giveBonus
    ? [
        {
          id: `tx-reg-${userId}`,
          type: 'bonus',
          title: 'Registration Bonus',
          amount: REGISTRATION_BONUS,
          status: 'Completed',
          createdAt: formatTimestamp(),
        },
      ]
    : [],
  checkedInDays: [],
  lastCheckInDate: null,
  lastSpinDate: null,
  claimedTasks: [],
});

const createDefaultStore = (): PlatformStore => {
  const primaryUser = createNewUser();
  return {
    activeUserId: primaryUser.userId,
    updatedAt: Date.now(),
    users: [primaryUser],
    depositRequests: [],
    withdrawRequests: [],
    depositMethods: DEFAULT_DEPOSIT_METHODS,
    plans: INVESTMENT_PLANS,
    banners: DEFAULT_BANNERS,
    chatMessages: [],
    settings: DEFAULT_ADMIN_SETTINGS,
  };
};

function normalizeStore(parsed: Partial<PlatformStore>): PlatformStore {
  const fallback = createDefaultStore();
  const users = parsed.users && parsed.users.length > 0 ? parsed.users : fallback.users;
  return {
    activeUserId: parsed.activeUserId || users[0].userId,
    updatedAt: parsed.updatedAt || Date.now(),
    users: users.map((u) => ({
      ...createNewUser(u.phone, u.userId, u.inviteCode, u.referredBy, false),
      ...u,
    })),
    depositRequests: parsed.depositRequests || [],
    withdrawRequests: parsed.withdrawRequests || [],
    depositMethods:
      parsed.depositMethods && parsed.depositMethods.length > 0
        ? parsed.depositMethods
        : DEFAULT_DEPOSIT_METHODS,
    plans: parsed.plans && parsed.plans.length > 0 ? parsed.plans : INVESTMENT_PLANS,
    banners: parsed.banners && parsed.banners.length > 0 ? parsed.banners : DEFAULT_BANNERS,
    chatMessages: parsed.chatMessages || [],
    settings: { ...DEFAULT_ADMIN_SETTINGS, ...(parsed.settings || {}) },
  };
}

function loadInitialStore(): PlatformStore {
  if (typeof window === 'undefined') return createDefaultStore();
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return createDefaultStore();
    return normalizeStore(JSON.parse(raw) as Partial<PlatformStore>);
  } catch {
    return createDefaultStore();
  }
}

export default function App() {
  const [store, setStore] = useState<PlatformStore>(loadInitialStore);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);
  const [visitingFromAdmin, setVisitingFromAdmin] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [activeModal, setActiveModal] = useState<QuickModalType>(null);

  const isRemoteUpdateRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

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

  // Open ?ref=CODE directly to Sign Up screen on first visit
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('ref') && !checkIsAdminRoute()) {
      setCurrentPage('auth');
    }
  }, []);

  // Real-time cross-tab sync (BroadcastChannel + storage event)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleIncoming = (incoming: PlatformStore) => {
      setStore((prev) => {
        if (incoming.updatedAt && incoming.updatedAt <= prev.updatedAt) return prev;
        isRemoteUpdateRef.current = true;
        return normalizeStore({ ...incoming, activeUserId: prev.activeUserId });
      });
    };

    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel(SYNC_CHANNEL);
      channelRef.current = bc;
      bc.onmessage = (e) => {
        if (e.data) handleIncoming(e.data as PlatformStore);
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORE_KEY && e.newValue) {
        try {
          handleIncoming(JSON.parse(e.newValue) as PlatformStore);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      channelRef.current?.close();
    };
  }, []);

  // Real-time Supabase sync when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void fetchRemoteStore().then((remote) => {
      if (!remote) return;
      setStore((prev) => {
        if (remote.updatedAt && remote.updatedAt <= prev.updatedAt) return prev;
        isRemoteUpdateRef.current = true;
        return normalizeStore({ ...remote, activeUserId: prev.activeUserId });
      });
    });

    const unsub = subscribeRemoteStore((remote) => {
      setStore((prev) => {
        if (remote.updatedAt && remote.updatedAt <= prev.updatedAt) return prev;
        isRemoteUpdateRef.current = true;
        return normalizeStore({ ...remote, activeUserId: prev.activeUserId });
      });
    });
    return unsub;
  }, []);

  // Persist & broadcast local updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // ignore quota error
    }
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    channelRef.current?.postMessage(store);
    if (isSupabaseConfigured) {
      void pushRemoteStore(store);
    }
  }, [store]);

  const mutateStore = (updater: (prev: PlatformStore) => PlatformStore) => {
    setStore((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: Date.now() };
    });
  };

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

  const rawState =
    store.users.find((u) => u.userId === store.activeUserId) || store.users[0];

  // Auto-reset check-in streak if user missed a calendar day!
  const todayKey = getTodayKey();
  const missedCheckIn =
    rawState.lastCheckInDate !== null && getDayDiff(rawState.lastCheckInDate, todayKey) > 1;
  const effectiveCheckedInDays = missedCheckIn ? [] : rawState.checkedInDays;

  const updateActiveUser = (updater: (prev: UserState) => UserState) => {
    mutateStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.userId === prev.activeUserId ? updater(u) : u)),
    }));
  };

  const addTransaction = (
    prev: UserState,
    tx: Omit<TransactionRecord, 'id' | 'createdAt'>
  ): TransactionRecord[] => [
    {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: formatTimestamp(),
    },
    ...prev.transactions,
  ];

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogin = (phone: string, inviteCode?: string) => {
    mutateStore((prev) => {
      const existing = prev.users.find((u) => u.phone === phone);
      if (existing) {
        return {
          ...prev,
          activeUserId: existing.userId,
          users: prev.users.map((u) =>
            u.userId === existing.userId ? { ...u, isLoggedIn: true } : u
          ),
        };
      }

      // Resolve referral chain up to 3 levels
      const l1 = inviteCode
        ? prev.users.find((u) => u.inviteCode.toUpperCase() === inviteCode.toUpperCase())
        : undefined;
      const l2 = l1?.referredBy
        ? prev.users.find((u) => u.userId === l1.referredBy)
        : undefined;
      const l3 = l2?.referredBy
        ? prev.users.find((u) => u.userId === l2.referredBy)
        : undefined;

      const newId = `${Math.floor(100000 + Math.random() * 899999)}`;
      const newUser = createNewUser(
        phone,
        newId,
        `SR${newId.slice(0, 4)}`,
        l1?.userId,
        true
      );

      const updatedUsers = prev.users.map((u) => {
        if (l1 && u.userId === l1.userId) {
          return {
            ...u,
            totalPromotions: u.totalPromotions + 1,
            level1Members: u.level1Members + 1,
          };
        }
        if (l2 && u.userId === l2.userId) {
          return {
            ...u,
            totalPromotions: u.totalPromotions + 1,
            level2Members: u.level2Members + 1,
          };
        }
        if (l3 && u.userId === l3.userId) {
          return {
            ...u,
            totalPromotions: u.totalPromotions + 1,
            level3Members: u.level3Members + 1,
          };
        }
        return u;
      });

      return {
        ...prev,
        activeUserId: newId,
        users: [newUser, ...updatedUsers],
      };
    });
    navigate('dashboard');
  };

  const handleDepositRequest = (
    amount: number,
    method: string,
    trxId?: string,
    senderNumber?: string
  ) => {
    const reqId = `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = formatTimestamp();
    mutateStore((prev) => {
      const user = prev.users.find((u) => u.userId === prev.activeUserId) || prev.users[0];
      return {
        ...prev,
        depositRequests: [
          {
            id: reqId,
            userId: user.userId,
            userPhone: user.phone,
            amount,
            method,
            trxId,
            senderNumber,
            status: 'Pending',
            createdAt: now,
          },
          ...prev.depositRequests,
        ],
        users: prev.users.map((u) =>
          u.userId === user.userId
            ? {
                ...u,
                transactions: addTransaction(u, {
                  type: 'deposit',
                  title: `Recharge Request (${method})`,
                  amount,
                  method,
                  status: 'Processing',
                }),
              }
            : u
        ),
      };
    });
  };

  const handleSaveBankCard = (bankCard: BankCard) => {
    updateActiveUser((prev) => ({
      ...prev,
      bankCard,
    }));
  };

  const handleWithdrawRequest = (
    amount: number,
    method: string,
    account: string
  ): boolean => {
    if (!rawState.hasApprovedDeposit || !rawState.bankCard || amount > rawState.balance) {
      return false;
    }
    const reqId = `wd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = formatTimestamp();
    mutateStore((prev) => {
      const user = prev.users.find((u) => u.userId === prev.activeUserId) || prev.users[0];
      return {
        ...prev,
        withdrawRequests: [
          {
            id: reqId,
            userId: user.userId,
            userPhone: user.phone,
            amount,
            method,
            account,
            status: 'Pending',
            createdAt: now,
          },
          ...prev.withdrawRequests,
        ],
        users: prev.users.map((u) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance - amount).toFixed(2)),
                transactions: addTransaction(u, {
                  type: 'withdraw',
                  title: `Withdrawal Request (${method})`,
                  amount: -amount,
                  method,
                  status: 'Processing',
                }),
              }
            : u
        ),
      };
    });
    return true;
  };

  // Admin: Approve deposit & automatically pay 3-level referral commissions (20% / 3% / 1%)
  const handleApproveDeposit = (requestId: string) => {
    mutateStore((prev) => {
      const req = prev.depositRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'Pending') return prev;
      const depositor = prev.users.find((u) => u.userId === req.userId);
      const l1 = depositor?.referredBy
        ? prev.users.find((u) => u.userId === depositor.referredBy)
        : undefined;
      const l2 = l1?.referredBy
        ? prev.users.find((u) => u.userId === l1.referredBy)
        : undefined;
      const l3 = l2?.referredBy
        ? prev.users.find((u) => u.userId === l2.referredBy)
        : undefined;

      const r1 = Number(((req.amount * prev.settings.level1Rate) / 100).toFixed(2));
      const r2 = Number(((req.amount * prev.settings.level2Rate) / 100).toFixed(2));
      const r3 = Number(((req.amount * prev.settings.level3Rate) / 100).toFixed(2));
      const today = getTodayKey();

      return {
        ...prev,
        depositRequests: prev.depositRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'Approved' } : r
        ),
        users: prev.users.map((u) => {
          if (u.userId === req.userId) {
            return {
              ...u,
              hasApprovedDeposit: true,
              balance: Number((u.balance + req.amount).toFixed(2)),
              transactions: addTransaction(u, {
                type: 'deposit',
                title: 'Recharge Approved by Admin',
                amount: req.amount,
                method: req.method,
                status: 'Completed',
              }),
            };
          }
          if (l1 && u.userId === l1.userId && r1 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r1).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r1).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r1).toFixed(2)),
              todayBonusDate: today,
              level1Deposit: Number((u.level1Deposit + req.amount).toFixed(2)),
              level1Earned: Number((u.level1Earned + r1).toFixed(2)),
              transactions: addTransaction(u, {
                type: 'commission',
                title: `Level 1 Commission (${prev.settings.level1Rate}%)`,
                amount: r1,
                status: 'Completed',
              }),
            };
          }
          if (l2 && u.userId === l2.userId && r2 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r2).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r2).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r2).toFixed(2)),
              todayBonusDate: today,
              level2Deposit: Number((u.level2Deposit + req.amount).toFixed(2)),
              level2Earned: Number((u.level2Earned + r2).toFixed(2)),
              transactions: addTransaction(u, {
                type: 'commission',
                title: `Level 2 Commission (${prev.settings.level2Rate}%)`,
                amount: r2,
                status: 'Completed',
              }),
            };
          }
          if (l3 && u.userId === l3.userId && r3 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r3).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r3).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r3).toFixed(2)),
              todayBonusDate: today,
              level3Deposit: Number((u.level3Deposit + req.amount).toFixed(2)),
              level3Earned: Number((u.level3Earned + r3).toFixed(2)),
              transactions: addTransaction(u, {
                type: 'commission',
                title: `Level 3 Commission (${prev.settings.level3Rate}%)`,
                amount: r3,
                status: 'Completed',
              }),
            };
          }
          return u;
        }),
      };
    });
  };

  const handleRejectDeposit = (requestId: string) => {
    mutateStore((prev) => ({
      ...prev,
      depositRequests: prev.depositRequests.map((r) =>
        r.id === requestId && r.status === 'Pending' ? { ...r, status: 'Rejected' } : r
      ),
    }));
  };

  const handleApproveWithdraw = (requestId: string) => {
    mutateStore((prev) => {
      const req = prev.withdrawRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'Pending') return prev;
      return {
        ...prev,
        withdrawRequests: prev.withdrawRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'Approved' } : r
        ),
        users: prev.users.map((u) =>
          u.userId === req.userId
            ? {
                ...u,
                transactions: addTransaction(u, {
                  type: 'withdraw',
                  title: 'Withdrawal Approved by Admin',
                  amount: -req.amount,
                  method: req.method,
                  status: 'Completed',
                }),
              }
            : u
        ),
      };
    });
  };

  const handleRejectWithdraw = (requestId: string) => {
    mutateStore((prev) => {
      const req = prev.withdrawRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'Pending') return prev;
      return {
        ...prev,
        withdrawRequests: prev.withdrawRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'Rejected' } : r
        ),
        users: prev.users.map((u) =>
          u.userId === req.userId
            ? {
                ...u,
                balance: Number((u.balance + req.amount).toFixed(2)),
                transactions: addTransaction(u, {
                  type: 'withdraw',
                  title: 'Withdrawal Rejected (Refunded)',
                  amount: req.amount,
                  method: req.method,
                  status: 'Completed',
                }),
              }
            : u
        ),
      };
    });
  };

  const handleAdjustBalance = (userId: string, delta: number, note: string) => {
    mutateStore((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.userId === userId
          ? {
              ...u,
              balance: Math.max(0, Number((u.balance + delta).toFixed(2))),
              transactions: addTransaction(u, {
                type: delta >= 0 ? 'deposit' : 'withdraw',
                title: note,
                amount: delta,
                status: 'Completed',
              }),
            }
          : u
      ),
    }));
  };

  const handleVisitUser = (userId: string) => {
    mutateStore((prev) => ({ ...prev, activeUserId: userId }));
    setVisitingFromAdmin(true);
    setCurrentPage('dashboard');
    goToPath('/');
  };

  const handleUserSendMessage = (text: string) => {
    mutateStore((prev) => {
      const user = prev.users.find((u) => u.userId === prev.activeUserId) || prev.users[0];
      return {
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            userId: user.userId,
            userPhone: user.phone,
            sender: 'user',
            text,
            createdAt: formatTimestamp(),
          },
        ],
      };
    });
  };

  const handleAdminReply = (userId: string, text: string) => {
    mutateStore((prev) => {
      const user = prev.users.find((u) => u.userId === userId);
      return {
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            userId,
            userPhone: user?.phone || `ID ${userId}`,
            sender: 'admin',
            text,
            createdAt: formatTimestamp(),
          },
        ],
      };
    });
  };

  const handleSaveDepositMethods = (depositMethods: DepositMethodConfig[]) => {
    mutateStore((prev) => ({ ...prev, depositMethods }));
  };

  const handleSavePlans = (plans: InvestmentPlan[]) => {
    mutateStore((prev) => ({ ...prev, plans }));
  };

  const handleSaveBanners = (banners: BannerSlide[]) => {
    mutateStore((prev) => ({ ...prev, banners }));
  };

  const handleSaveSettings = (settings: AdminSettings) => {
    mutateStore((prev) => ({ ...prev, settings }));
  };

  const handleInvest = (plan: InvestmentPlan): boolean => {
    if (plan.price > rawState.balance) return false;
    updateActiveUser((prev) => ({
      ...prev,
      balance: Number((prev.balance - plan.price).toFixed(2)),
      activeInvestments: [
        {
          id: `inv-${Date.now()}`,
          planId: plan.id,
          vip: plan.vip,
          name: plan.name,
          price: plan.price,
          dailyIncome: plan.dailyIncome,
          totalRevenue: plan.totalRevenue,
          cycleDays: plan.cycleDays,
          daysElapsed: 0,
          startedAt: formatTimestamp(),
        },
        ...prev.activeInvestments,
      ],
      transactions: addTransaction(prev, {
        type: 'invest',
        title: `Plan Activated · ${plan.vip} ${plan.name}`,
        amount: -plan.price,
        status: 'Completed',
      }),
    }));
    return true;
  };

  const handleCheckIn = (day: number, reward: number) => {
    updateActiveUser((prev) => {
      if (prev.lastCheckInDate === todayKey) return prev;
      const baseDays =
        prev.lastCheckInDate && getDayDiff(prev.lastCheckInDate, todayKey) > 1
          ? []
          : prev.checkedInDays;
      return {
        ...prev,
        balance: Number((prev.balance + reward).toFixed(2)),
        checkedInDays: baseDays.includes(day) ? baseDays : [...baseDays, day],
        lastCheckInDate: todayKey,
        transactions: addTransaction(prev, {
          type: 'checkin',
          title: `Daily Check-in · Day ${day}`,
          amount: reward,
          status: 'Completed',
        }),
      };
    });
  };

  const handleClaimTask = (taskId: string, title: string, reward: number) => {
    updateActiveUser((prev) => {
      if (prev.claimedTasks.includes(taskId)) return prev;
      return {
        ...prev,
        balance: Number((prev.balance + reward).toFixed(2)),
        claimedTasks: [...prev.claimedTasks, taskId],
        transactions: addTransaction(prev, {
          type: 'task',
          title: `Task Bonus · ${title}`,
          amount: reward,
          status: 'Completed',
        }),
      };
    });
  };

  const handleSpinWin = (reward: number) => {
    updateActiveUser((prev) => ({
      ...prev,
      balance: Number((prev.balance + reward).toFixed(2)),
      lastSpinDate: todayKey,
      transactions:
        reward > 0
          ? addTransaction(prev, {
              type: 'spin',
              title: 'Lucky Spin Reward',
              amount: reward,
              status: 'Completed',
            })
          : prev.transactions,
    }));
  };

  if (isAdminRoute) {
    return (
      <AdminPanelView
        users={store.users}
        depositRequests={store.depositRequests}
        withdrawRequests={store.withdrawRequests}
        depositMethods={store.depositMethods}
        plans={store.plans}
        banners={store.banners}
        chatMessages={store.chatMessages}
        settings={store.settings}
        onApproveDeposit={handleApproveDeposit}
        onRejectDeposit={handleRejectDeposit}
        onApproveWithdraw={handleApproveWithdraw}
        onRejectWithdraw={handleRejectWithdraw}
        onAdjustBalance={handleAdjustBalance}
        onVisitUser={handleVisitUser}
        onAdminReply={handleAdminReply}
        onSaveDepositMethods={handleSaveDepositMethods}
        onSavePlans={handleSavePlans}
        onSaveBanners={handleSaveBanners}
        onSaveSettings={handleSaveSettings}
        onOpenUserSite={() => {
          setVisitingFromAdmin(false);
          goToPath('/');
        }}
      />
    );
  }

  const activePlanTotal = rawState.activeInvestments.reduce((sum, item) => sum + item.price, 0);
  const userChatMessages = store.chatMessages.filter((m) => m.userId === rawState.userId);

  if (currentPage === 'auth') {
    return <AuthView onLogin={handleLogin} onBack={() => navigate('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#0F172A]">
      {visitingFromAdmin && (
        <div className="sticky top-0 z-50 bg-[#0A2D7C] text-white px-4 py-2 flex items-center justify-between gap-2 text-[12.5px]">
          <span className="truncate font-medium">
            Viewing account: <strong>{rawState.phone}</strong> (ID: {rawState.userId})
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
            <span>Back to Admin</span>
          </button>
        </div>
      )}

      <DesktopTopNav currentPage={currentPage} onNavigate={navigate} />

      <main className="mx-auto w-full max-w-5xl md:px-6 md:pt-6">
        {currentPage === 'dashboard' && (
          <DashboardView
            balance={rawState.balance}
            activePlanTotal={activePlanTotal}
            banners={store.banners}
            plans={store.plans}
            onInvest={handleInvest}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
          />
        )}

        {currentPage === 'invest' && (
          <InvestView
            balance={rawState.balance}
            plans={store.plans}
            onInvest={handleInvest}
            onGoRecharge={() => navigate('recharge')}
            onViewActive={() => navigate('active-products')}
          />
        )}

        {currentPage === 'recharge' && (
          <RechargeView
            balance={rawState.balance}
            depositMethods={store.depositMethods}
            depositRequests={store.depositRequests}
            minDeposit={store.settings.minDeposit}
            onBack={() => navigate('dashboard')}
            onHistory={() => navigate('history')}
            onDeposit={handleDepositRequest}
          />
        )}

        {currentPage === 'withdraw' && (
          <WithdrawView
            balance={rawState.balance}
            hasApprovedDeposit={rawState.hasApprovedDeposit}
            bankCard={rawState.bankCard}
            withdrawRequests={store.withdrawRequests}
            minWithdraw={store.settings.minWithdraw}
            onBack={() => navigate('dashboard')}
            onGoDeposit={() => navigate('recharge')}
            onHistory={() => navigate('history')}
            onSaveBankCard={handleSaveBankCard}
            onWithdraw={handleWithdrawRequest}
          />
        )}

        {currentPage === 'team' && (
          <TeamView
            inviteCode={rawState.inviteCode}
            commissionBonus={rawState.commissionBonus}
            todayBonus={rawState.todayBonusDate === todayKey ? rawState.todayBonus : 0}
            totalPromotions={rawState.totalPromotions}
            level1Rate={store.settings.level1Rate}
            level2Rate={store.settings.level2Rate}
            level3Rate={store.settings.level3Rate}
            level1Members={rawState.level1Members}
            level2Members={rawState.level2Members}
            level3Members={rawState.level3Members}
            level1Deposit={rawState.level1Deposit}
            level2Deposit={rawState.level2Deposit}
            level3Deposit={rawState.level3Deposit}
            level1Earned={rawState.level1Earned}
            level2Earned={rawState.level2Earned}
            level3Earned={rawState.level3Earned}
          />
        )}

        {currentPage === 'profile' && (
          <ProfileView
            phone={rawState.phone}
            userId={rawState.userId}
            balance={rawState.balance}
            commissionBonus={rawState.commissionBonus}
            activePlanTotal={activePlanTotal}
            activeCount={rawState.activeInvestments.length}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
            onSignOut={() => navigate('auth')}
          />
        )}

        {currentPage === 'active-products' && (
          <ActiveProductsView
            investments={rawState.activeInvestments}
            onBack={() => navigate('invest')}
            onExplorePlans={() => navigate('invest')}
          />
        )}

        {currentPage === 'history' && (
          <HistoryView
            transactions={rawState.transactions}
            onBack={() => navigate('dashboard')}
          />
        )}

        {currentPage === 'support' && (
          <SupportChatView
            messages={userChatMessages}
            onBack={() => navigate('dashboard')}
            onSendMessage={handleUserSendMessage}
          />
        )}
      </main>

      <MobileBottomNav currentPage={currentPage} onNavigate={navigate} />

      <QuickModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        checkedInDays={effectiveCheckedInDays}
        hasCheckedInToday={rawState.lastCheckInDate === todayKey}
        onCheckIn={handleCheckIn}
        claimedTasks={rawState.claimedTasks}
        hasApprovedDeposit={rawState.hasApprovedDeposit}
        totalReferrals={rawState.level1Members}
        onClaimTask={handleClaimTask}
        hasSpunToday={rawState.lastSpinDate === todayKey}
        onSpinWin={handleSpinWin}
        inviteCode={rawState.inviteCode}
        telegramLink={store.settings.telegramLink}
        siteNotice={store.settings.siteNotice}
      />
    </div>
  );
}
