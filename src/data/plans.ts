import type { InvestmentPlan } from '../types';

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'vip1-becss',
    vip: 'VIP1',
    name: 'BECSS',
    price: 400,
    dailyIncome: 35,
    totalRevenue: 770,
    cycleDays: 22,
  },
  {
    id: 'vip2-biomass',
    vip: 'VIP2',
    name: 'Biomass',
    price: 700,
    dailyIncome: 50,
    totalRevenue: 1250,
    cycleDays: 25,
  },
  {
    id: 'vip3-hydro',
    vip: 'VIP3',
    name: 'Storage Hydropower',
    price: 1200,
    dailyIncome: 95,
    totalRevenue: 2660,
    cycleDays: 28,
  },
  {
    id: 'vip4-solar',
    vip: 'VIP4',
    name: 'Solar Thermal',
    price: 2500,
    dailyIncome: 210,
    totalRevenue: 6300,
    cycleDays: 30,
  },
  {
    id: 'vip5-wind',
    vip: 'VIP5',
    name: 'Offshore Wind',
    price: 5000,
    dailyIncome: 460,
    totalRevenue: 16100,
    cycleDays: 35,
  },
];

export const RECHARGE_AMOUNTS = [
  300, 500, 1000,
  2000, 3000, 4000,
  5000, 10000, 20000,
];

export const PAYMENT_METHODS = [
  'USDT TRC20',
  'USDT BEP20',
  'bKash (Demo)',
  'Nagad (Demo)',
];

export const CHECK_IN_REWARDS = [
  { day: 1, reward: 1 },
  { day: 2, reward: 1.5 },
  { day: 3, reward: 2 },
  { day: 4, reward: 2.5 },
  { day: 5, reward: 3 },
  { day: 6, reward: 4 },
  { day: 7, reward: 5 },
];

export const DAILY_TASKS = [
  {
    id: 'task-checkin',
    title: 'Complete Daily Check-in',
    subtitle: 'Check in once today to claim bonus',
    reward: 1.0,
  },
  {
    id: 'task-share',
    title: 'Share Invite Link',
    subtitle: 'Copy your referral link for Level 1 friends',
    reward: 2.0,
  },
  {
    id: 'task-spin',
    title: 'Try Lucky Spin Reward',
    subtitle: 'Use your daily free lucky draw spin',
    reward: 1.5,
  },
  {
    id: 'task-channel',
    title: 'Visit Official Channel',
    subtitle: 'Open community announcements panel',
    reward: 1.0,
  },
];

export const SPIN_SEGMENTS = [
  { label: '$1.00', value: 1, color: '#246BFD' },
  { label: '$5.00', value: 5, color: '#38BDF8' },
  { label: '$0.50', value: 0.5, color: '#1E40AF' },
  { label: '$10.00', value: 10, color: '#12B774' },
  { label: '$2.00', value: 2, color: '#6366F1' },
  { label: '$0.00', value: 0, color: '#64748B' },
  { label: '$3.00', value: 3, color: '#EC4899' },
  { label: '$15.00', value: 15, color: '#F59E0B' },
];

export const COMMISSION_LEVELS = [
  { level: 'LV1', rate: '8%', label: 'Direct Referral (Level 1)', members: 0, deposit: 0, earned: 0 },
  { level: 'LV2', rate: '3%', label: 'Indirect Referral (Level 2)', members: 0, deposit: 0, earned: 0 },
  { level: 'LV3', rate: '0%', label: 'Indirect Referral (Level 3)', members: 0, deposit: 0, earned: 0 },
];
