export type AppPage =
  | 'dashboard'
  | 'invest'
  | 'recharge'
  | 'withdraw'
  | 'team'
  | 'profile'
  | 'auth'
  | 'active-products'
  | 'history'
  | 'deposit-history'
  | 'withdraw-history'
  | 'bonus-history'
  | 'support';

export type TransactionType = 'deposit' | 'withdraw' | 'invest' | 'checkin' | 'spin' | 'task' | 'bonus' | 'commission';

export interface TransactionRecord {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  method?: string;
  status: 'Completed' | 'Processing' | 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  refId?: string;
}

export interface InvestmentPlan {
  id: string;
  vip: string;
  name: string;
  price: number;
  dailyIncome: number;
  totalRevenue: number;
  cycleDays: number;
  image?: string;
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
  startedAtMs?: number;
  lastPayoutAtMs?: number;
}

export interface BankCard {
  method: string;
  accountName: string;
  accountNumber: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userPhone: string;
  sender: 'user' | 'admin';
  text: string;
  createdAt: string;
  readByAdmin?: boolean;
}

export interface UserState {
  isLoggedIn: boolean;
  phone: string;
  userId: string;
  inviteCode: string;
  referredBy?: string;
  balance: number;
  commissionBonus: number;
  todayBonus: number;
  todayBonusDate?: string;
  totalPromotions: number;
  level1Members: number;
  level2Members: number;
  level3Members: number;
  level1Deposit: number;
  level2Deposit: number;
  level3Deposit: number;
  level1Earned: number;
  level2Earned: number;
  level3Earned: number;
  hasApprovedDeposit: boolean;
  bankCard?: BankCard;
  activeInvestments: ActiveInvestment[];
  transactions: TransactionRecord[];
  checkedInDays: number[];
  lastCheckInDate: string | null;
  lastSpinDate: string | null;
  claimedTasks: string[];
}

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface DepositRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  method: string;
  trxId?: string;
  senderNumber?: string;
  status: RequestStatus;
  createdAt: string;
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  method: string;
  account: string;
  status: RequestStatus;
  createdAt: string;
}

export interface DepositMethodConfig {
  id: string;
  name: string;
  number: string;
  label: string;
  enabled: boolean;
}

export interface AdminSettings {
  minDeposit: number;
  minWithdraw: number;
  level1Rate: number;
  level2Rate: number;
  level3Rate: number;
  siteNotice: string;
  supportNote: string;
  telegramLink: string;
}

export interface BannerSlide {
  id: string;
  src: string;
  alt: string;
}

export interface PlatformStore {
  activeUserId: string;
  updatedAt: number;
  users: UserState[];
  depositRequests: DepositRequest[];
  withdrawRequests: WithdrawRequest[];
  depositMethods: DepositMethodConfig[];
  plans: InvestmentPlan[];
  banners: BannerSlide[];
  chatMessages: ChatMessage[];
  settings: AdminSettings;
}
