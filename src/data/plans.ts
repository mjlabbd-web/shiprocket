import type { InvestmentPlan } from '../types';

export const REGISTRATION_BONUS = 200;

export const PLAN_IMAGES: Record<string, string> = {
  'vip1-becss': '/src/assets/images/plan_vip1_ship_1798159209248.jpg',
  'vip2-biomass': '/src/assets/images/plan_vip2_jet_1798159211203.jpg',
  'vip3-hydro': '/src/assets/images/plan_vip3_vessel_1798159211229.jpg',
  'vip4-solar': '/src/assets/images/plan_vip4_aircargo_1798159211256.jpg',
  'vip5-wind': '/src/assets/images/plan_vip5_fleet_1798159210501.jpg',
};

export const getPlanImage = (planId: string, vip?: string): string => {
  if (PLAN_IMAGES[planId]) return PLAN_IMAGES[planId];
  const v = (vip || '').toUpperCase();
  if (v.includes('2')) return PLAN_IMAGES['vip2-biomass'];
  if (v.includes('3')) return PLAN_IMAGES['vip3-hydro'];
  if (v.includes('4')) return PLAN_IMAGES['vip4-solar'];
  if (v.includes('5')) return PLAN_IMAGES['vip5-wind'];
  return PLAN_IMAGES['vip1-becss'];
};

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'vip1-becss',
    vip: 'VIP1',
    name: 'BECSS',
    price: 400,
    dailyIncome: 35,
    totalRevenue: 770,
    cycleDays: 22,
    image: PLAN_IMAGES['vip1-becss'],
  },
  {
    id: 'vip2-biomass',
    vip: 'VIP2',
    name: 'Biomass',
    price: 700,
    dailyIncome: 50,
    totalRevenue: 1250,
    cycleDays: 25,
    image: PLAN_IMAGES['vip2-biomass'],
  },
  {
    id: 'vip3-hydro',
    vip: 'VIP3',
    name: 'Storage Hydropower',
    price: 1200,
    dailyIncome: 95,
    totalRevenue: 2660,
    cycleDays: 28,
    image: PLAN_IMAGES['vip3-hydro'],
  },
  {
    id: 'vip4-solar',
    vip: 'VIP4',
    name: 'Solar Thermal',
    price: 2500,
    dailyIncome: 210,
    totalRevenue: 6300,
    cycleDays: 30,
    image: PLAN_IMAGES['vip4-solar'],
  },
  {
    id: 'vip5-wind',
    vip: 'VIP5',
    name: 'Offshore Wind',
    price: 5000,
    dailyIncome: 460,
    totalRevenue: 16100,
    cycleDays: 35,
    image: PLAN_IMAGES['vip5-wind'],
  },
];

export const RECHARGE_AMOUNTS = [
  450, 500, 1000,
  2000, 3000, 4000,
  5000, 10000, 20000,
];

export const PAYMENT_METHODS = ['bKash', 'Nagad'];

export const CHECK_IN_REWARDS = [
  { day: 1, reward: 1 },
  { day: 2, reward: 3 },
  { day: 3, reward: 5 },
  { day: 4, reward: 7 },
  { day: 5, reward: 10 },
  { day: 6, reward: 13 },
  { day: 7, reward: 15 },
  { day: 8, reward: 17 },
  { day: 9, reward: 20 },
];

export const DAILY_TASKS = [
  {
    id: 'task-1-deposit',
    order: 1,
    title: 'Task 1 · Complete 1 Deposit',
    subtitle: 'Make a deposit to unlock your bonus',
    reward: 14,
    type: 'deposit' as const,
    target: 1,
  },
  {
    id: 'task-2-ref1',
    order: 2,
    title: 'Task 2 · Complete 1 Referral',
    subtitle: 'Invite 1 friend via your referral link',
    reward: 6,
    type: 'referral' as const,
    target: 1,
  },
  {
    id: 'task-3-ref5',
    order: 3,
    title: 'Task 3 · Complete 5 Referrals',
    subtitle: 'Invite 5 friends via your referral link',
    reward: 50,
    type: 'referral' as const,
    target: 5,
  },
  {
    id: 'task-4-ref10',
    order: 4,
    title: 'Task 4 · Complete 10 Referrals',
    subtitle: 'Invite 10 friends via your referral link',
    reward: 150,
    type: 'referral' as const,
    target: 10,
  },
];

export const SPIN_SEGMENTS = [
  { label: '৳1.00', value: 1, color: '#246BFD' },
  { label: '৳5.00', value: 5, color: '#38BDF8' },
  { label: '৳0.50', value: 0.5, color: '#1E40AF' },
  { label: '৳10.00', value: 10, color: '#12B774' },
  { label: '৳2.00', value: 2, color: '#6366F1' },
  { label: '৳0.00', value: 0, color: '#64748B' },
  { label: '৳3.00', value: 3, color: '#EC4899' },
  { label: '৳15.00', value: 15, color: '#F59E0B' },
];

export const COMMISSION_LEVELS = [
  { level: 'LV1', rate: '20%', label: 'Direct Referral (Level 1)', members: 0, deposit: 0, earned: 0 },
  { level: 'LV2', rate: '3%', label: 'Indirect Referral (Level 2)', members: 0, deposit: 0, earned: 0 },
  { level: 'LV3', rate: '1%', label: 'Indirect Referral (Level 3)', members: 0, deposit: 0, earned: 0 },
];

export const DEFAULT_DEPOSIT_METHODS = [
  {
    id: 'bkash',
    name: 'bKash',
    number: '01700-000000',
    label: 'bKash Personal / Agent Number',
    enabled: true,
  },
  {
    id: 'nagad',
    name: 'Nagad',
    number: '01800-000000',
    label: 'Nagad Personal / Agent Number',
    enabled: true,
  },
];

export const DEFAULT_ADMIN_SETTINGS = {
  minDeposit: 450,
  minWithdraw: 10,
  level1Rate: 20,
  level2Rate: 3,
  level3Rate: 1,
  siteNotice: 'Welcome to shiprocket! Registration bonus ৳200 added for new accounts.',
  supportNote: 'Average response under 5 minutes.',
  telegramLink: 'https://t.me/',
};

export const DEFAULT_BANNERS = [
  {
    id: 'banner-1',
    src: '/src/assets/images/promo_banner_warehouse_1798143205320.jpg',
    alt: 'Smart logistics warehouse background',
  },
  {
    id: 'banner-2',
    src: '/src/assets/images/promo_banner_delivery_1798143205097.jpg',
    alt: 'Express cargo delivery background',
  },
  {
    id: 'banner-3',
    src: '/src/assets/images/promo_banner_network_1798143204091.jpg',
    alt: 'Global shipping network background',
  },
];
