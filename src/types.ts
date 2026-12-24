export type AppPage =
  | 'dashboard'
  | 'invest'
  | 'recharge'
  | 'withdraw'
  | 'team'
  | 'profile'
  | 'auth'
  | 'active-products'
  | 'history';

export type TransactionType = 'deposit' | 'withdraw' | 'invest' | 'checkin' | 'spin' | 'task';

export interface TransactionRecord {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  method?: string;
  status: 'Completed' | 'Processing';
  createdAt: string;
}

export interface InvestmentPlan {
  id: string;
  vip: string;
  name: string;
  price: number;
  dailyIncome: number;
  totalRevenue: number;
  cycleDays: number;
}

export interface ActiveInvestment {
  id: string;
  planId: string;
  vip: string;
  name: string;
  price: number;
  dailyIncome: number;
  totalRevenue: number;
  cycleDays: number;
  daysElapsed: number;
  startedAt: string;
}

export interface UserState {
  isLoggedIn: boolean;
  phone: string;
  userId: string;
  inviteCode: string;
  balance: number;
  commissionBonus: number;
  todayBonus: number;
  totalPromotions: number;
  activeInvestments: ActiveInvestment[];
  transactions: TransactionRecord[];
  checkedInDays: number[];
  lastCheckInDate: string | null;
  lastSpinDate: string | null;
  claimedTasks: string[];
}
