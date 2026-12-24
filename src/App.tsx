import { useEffect, useState } from 'react';
import { AuthView } from './components/AuthView';
import { DesktopTopNav, MobileBottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { InvestView } from './components/InvestView';
import { ActiveProductsView, HistoryView, ProfileView } from './components/ProfileView';
import { QuickModals, type QuickModalType } from './components/QuickModals';
import { RechargeView } from './components/RechargeView';
import { TeamView } from './components/TeamView';
import { WithdrawView } from './components/WithdrawView';
import type { AppPage, InvestmentPlan, TransactionRecord, UserState } from './types';

const STORAGE_KEY = 'drax_shiprocket_state_v1';

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const formatTimestamp = () =>
  new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const DEFAULT_STATE: UserState = {
  isLoggedIn: true,
  phone: '+880 1700000000',
  userId: '804219',
  inviteCode: 'DRAX8042',
  balance: 0,
  commissionBonus: 0,
  todayBonus: 0,
  totalPromotions: 0,
  activeInvestments: [],
  transactions: [],
  checkedInDays: [],
  lastCheckInDate: null,
  lastSpinDate: null,
  claimedTasks: [],
};

function loadInitialState(): UserState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<UserState>) };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<UserState>(loadInitialState);
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [activeModal, setActiveModal] = useState<QuickModalType>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

  const handleLogin = (phone: string) => {
    setState((prev) => ({
      ...prev,
      isLoggedIn: true,
      phone,
    }));
    navigate('dashboard');
  };

  const handleDeposit = (amount: number, method: string) => {
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + amount).toFixed(2)),
      transactions: addTransaction(prev, {
        type: 'deposit',
        title: 'Account Recharge (Demo)',
        amount,
        method,
        status: 'Completed',
      }),
    }));
  };

  const handleWithdraw = (amount: number, method: string): boolean => {
    if (amount > state.balance) return false;
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance - amount).toFixed(2)),
      transactions: addTransaction(prev, {
        type: 'withdraw',
        title: 'Withdrawal Request (Demo)',
        amount: -amount,
        method,
        status: 'Processing',
      }),
    }));
    return true;
  };

  const handleInvest = (plan: InvestmentPlan): boolean => {
    if (plan.price > state.balance) return false;
    setState((prev) => ({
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
    const today = getTodayKey();
    setState((prev) => {
      if (prev.lastCheckInDate === today) return prev;
      return {
        ...prev,
        balance: Number((prev.balance + reward).toFixed(2)),
        checkedInDays: prev.checkedInDays.includes(day)
          ? prev.checkedInDays
          : [...prev.checkedInDays, day],
        lastCheckInDate: today,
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
    setState((prev) => {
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
    const today = getTodayKey();
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + reward).toFixed(2)),
      lastSpinDate: today,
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

  const activePlanTotal = state.activeInvestments.reduce((sum, item) => sum + item.price, 0);
  const todayKey = getTodayKey();

  if (currentPage === 'auth') {
    return <AuthView onLogin={handleLogin} onBack={() => navigate('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#0F172A]">
      <DesktopTopNav currentPage={currentPage} onNavigate={navigate} />

      <main className="mx-auto w-full max-w-5xl md:px-6 md:pt-6">
        {currentPage === 'dashboard' && (
          <DashboardView
            balance={state.balance}
            activePlanTotal={activePlanTotal}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
          />
        )}

        {currentPage === 'invest' && (
          <InvestView
            balance={state.balance}
            onInvest={handleInvest}
            onGoRecharge={() => navigate('recharge')}
            onViewActive={() => navigate('active-products')}
          />
        )}

        {currentPage === 'recharge' && (
          <RechargeView
            balance={state.balance}
            onBack={() => navigate('dashboard')}
            onHistory={() => navigate('history')}
            onDeposit={handleDeposit}
          />
        )}

        {currentPage === 'withdraw' && (
          <WithdrawView
            balance={state.balance}
            onBack={() => navigate('dashboard')}
            onHistory={() => navigate('history')}
            onWithdraw={handleWithdraw}
          />
        )}

        {currentPage === 'team' && (
          <TeamView
            inviteCode={state.inviteCode}
            commissionBonus={state.commissionBonus}
            todayBonus={state.todayBonus}
            totalPromotions={state.totalPromotions}
          />
        )}

        {currentPage === 'profile' && (
          <ProfileView
            phone={state.phone}
            userId={state.userId}
            balance={state.balance}
            commissionBonus={state.commissionBonus}
            activePlanTotal={activePlanTotal}
            activeCount={state.activeInvestments.length}
            onNavigate={navigate}
            onOpenModal={(modal) => setActiveModal(modal)}
            onSignOut={() => navigate('auth')}
          />
        )}

        {currentPage === 'active-products' && (
          <ActiveProductsView
            investments={state.activeInvestments}
            onBack={() => navigate('invest')}
            onExplorePlans={() => navigate('invest')}
          />
        )}

        {currentPage === 'history' && (
          <HistoryView
            transactions={state.transactions}
            onBack={() => navigate('dashboard')}
          />
        )}
      </main>

      <MobileBottomNav currentPage={currentPage} onNavigate={navigate} />

      <QuickModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        checkedInDays={state.checkedInDays}
        hasCheckedInToday={state.lastCheckInDate === todayKey}
        onCheckIn={handleCheckIn}
        claimedTasks={state.claimedTasks}
        onClaimTask={handleClaimTask}
        hasSpunToday={state.lastSpinDate === todayKey}
        onSpinWin={handleSpinWin}
        inviteCode={state.inviteCode}
      />
    </div>
  );
}
