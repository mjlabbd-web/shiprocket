import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const TABLE_NAME = 'shiprocket_store';
const ROW_ID = 'main';
const REGISTRATION_BONUS = 200;

const PLAN_IMAGES: Record<string, string> = {
  'vip1-becss': '/src/assets/images/plan_vip1_ship_1798159209248.jpg',
  'vip2-biomass': '/src/assets/images/plan_vip2_jet_1798159211203.jpg',
  'vip3-hydro': '/src/assets/images/plan_vip3_vessel_1798159211229.jpg',
  'vip4-solar': '/src/assets/images/plan_vip4_aircargo_1798159211256.jpg',
  'vip5-wind': '/src/assets/images/plan_vip5_fleet_1798159210501.jpg',
};

const getPlanImage = (planId: string, vip?: string): string => {
  if (PLAN_IMAGES[planId]) return PLAN_IMAGES[planId];
  const v = String(vip || '').toUpperCase();
  if (v.includes('2')) return PLAN_IMAGES['vip2-biomass'];
  if (v.includes('3')) return PLAN_IMAGES['vip3-hydro'];
  if (v.includes('4')) return PLAN_IMAGES['vip4-solar'];
  if (v.includes('5')) return PLAN_IMAGES['vip5-wind'];
  return PLAN_IMAGES['vip1-becss'];
};

const DEFAULT_PLANS = [
  { id: 'vip1-becss', vip: 'VIP1', name: 'BECSS', price: 400, dailyIncome: 35, totalRevenue: 770, cycleDays: 22, image: PLAN_IMAGES['vip1-becss'] },
  { id: 'vip2-biomass', vip: 'VIP2', name: 'Biomass', price: 700, dailyIncome: 50, totalRevenue: 1250, cycleDays: 25, image: PLAN_IMAGES['vip2-biomass'] },
  { id: 'vip3-hydro', vip: 'VIP3', name: 'Storage Hydropower', price: 1200, dailyIncome: 95, totalRevenue: 2660, cycleDays: 28, image: PLAN_IMAGES['vip3-hydro'] },
  { id: 'vip4-solar', vip: 'VIP4', name: 'Solar Thermal', price: 2500, dailyIncome: 210, totalRevenue: 6300, cycleDays: 30, image: PLAN_IMAGES['vip4-solar'] },
  { id: 'vip5-wind', vip: 'VIP5', name: 'Offshore Wind', price: 5000, dailyIncome: 460, totalRevenue: 16100, cycleDays: 35, image: PLAN_IMAGES['vip5-wind'] },
];

const CHECK_IN_REWARDS = [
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

const DAILY_TASKS = [
  { id: 'task-1-deposit', order: 1, title: 'Task 1 · Complete 1 Deposit', reward: 14, type: 'deposit', target: 1 },
  { id: 'task-2-ref1', order: 2, title: 'Task 2 · Complete 1 Referral', reward: 6, type: 'referral', target: 1 },
  { id: 'task-3-ref5', order: 3, title: 'Task 3 · Complete 5 Referrals', reward: 50, type: 'referral', target: 5 },
  { id: 'task-4-ref10', order: 4, title: 'Task 4 · Complete 10 Referrals', reward: 150, type: 'referral', target: 10 },
];

const SPIN_VALUES = [1, 5, 0.5, 10, 2, 0, 3, 15];

const DEFAULT_DEPOSIT_METHODS = [
  { id: 'bkash', name: 'bKash', number: '01700-000000', label: 'bKash Personal / Agent Number', enabled: true },
  { id: 'nagad', name: 'Nagad', number: '01800-000000', label: 'Nagad Personal / Agent Number', enabled: true },
];

const DEFAULT_SETTINGS = {
  minDeposit: 450,
  minWithdraw: 10,
  level1Rate: 20,
  level2Rate: 3,
  level3Rate: 1,
  siteNotice: 'Welcome to shiprocket! Registration bonus ৳200 added for new accounts.',
  supportNote: 'Average response under 5 minutes.',
  telegramLink: 'https://t.me/',
};

const DEFAULT_BANNERS = [
  { id: 'banner-1', src: '/src/assets/images/promo_banner_warehouse_1798143205320.jpg', alt: 'Smart logistics warehouse background' },
  { id: 'banner-2', src: '/src/assets/images/promo_banner_delivery_1798143205097.jpg', alt: 'Express cargo delivery background' },
  { id: 'banner-3', src: '/src/assets/images/promo_banner_network_1798143204091.jpg', alt: 'Global shipping network background' },
];

type AnyRecord = Record<string, any>;

const ephemeralSecret = crypto.randomBytes(32).toString('base64url');
const getSigningSecret = () => (process.env.SESSION_SECRET || '').trim() || ephemeralSecret;

const getTodayKey = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const getDayDiff = (from: string, to: string) =>
  Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86400000);
const formatTimestamp = () =>
  new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Dhaka',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

function maskPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 6) return '****';
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}

function isSafeBannerSrc(src: unknown): boolean {
  if (typeof src !== 'string') return false;
  const s = src.trim();
  if (!s) return false;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeHttpUrl(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const s = val.trim();
  if (!s) return false;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function safeCompare(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('base64url');
  const hash = crypto.scryptSync(password, salt, 32).toString('base64url');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: unknown): boolean {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  try {
    const derived = crypto.scryptSync(password, parts[1], 32).toString('base64url');
    return safeCompare(derived, parts[2]);
  } catch {
    return false;
  }
}

function signToken(payload: AnyRecord): string {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(req: Request, expectedRole?: 'user' | 'admin'): AnyRecord | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  if (!safeCompare(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as AnyRecord;
    if (!data || typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    if (expectedRole && data.role !== expectedRole) return null;
    return data;
  } catch {
    return null;
  }
}

function getSupabaseEnv() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const adminPassword = (process.env.ADMIN_PASSWORD || '').trim();
  const validUrl = /^https?:\/\//i.test(url) && !url.includes('YOUR_PROJECT_ID');
  return {
    url: validUrl ? url : '',
    anonKey: anonKey && !anonKey.includes('YOUR_SUPABASE_ANON_KEY') ? anonKey : '',
    serviceKey: serviceKey && !serviceKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY') ? serviceKey : '',
    adminPassword,
  };
}

function createDefaultStore(): AnyRecord {
  return {
    activeUserId: '',
    updatedAt: Date.now(),
    users: [],
    depositRequests: [],
    withdrawRequests: [],
    depositMethods: DEFAULT_DEPOSIT_METHODS,
    plans: DEFAULT_PLANS,
    banners: DEFAULT_BANNERS,
    chatMessages: [],
    settings: DEFAULT_SETTINGS,
    adminPasswordHash: null,
  };
}

function sanitizeDepositMethods(raw: unknown): AnyRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 20)
    .map((m: AnyRecord, idx: number) => ({
      id: String(m?.id || `method-${idx + 1}`).trim().slice(0, 40),
      name: String(m?.name || 'Wallet').trim().slice(0, 40),
      number: String(m?.number || '').trim().slice(0, 80),
      label: String(m?.label || `${m?.name || 'Wallet'} Number`).trim().slice(0, 80),
      enabled: Boolean(m?.enabled !== false),
    }))
    .filter((m) => m.id && m.name);
}

function normalizeStore(raw: unknown): AnyRecord {
  const base = createDefaultStore();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as AnyRecord;
  const sanitizedMethods = sanitizeDepositMethods(r.depositMethods);
  const rawPlans = Array.isArray(r.plans) && r.plans.length > 0 ? r.plans : DEFAULT_PLANS;
  return {
    activeUserId: typeof r.activeUserId === 'string' ? r.activeUserId : '',
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now(),
    users: Array.isArray(r.users) ? r.users : [],
    depositRequests: Array.isArray(r.depositRequests) ? r.depositRequests : [],
    withdrawRequests: Array.isArray(r.withdrawRequests) ? r.withdrawRequests : [],
    depositMethods: sanitizedMethods.length > 0 ? sanitizedMethods : DEFAULT_DEPOSIT_METHODS,
    plans: rawPlans.map((p: AnyRecord) => ({
      ...p,
      image: typeof p?.image === 'string' && p.image.trim() ? p.image : getPlanImage(String(p?.id || ''), String(p?.vip || '')),
    })),
    banners: Array.isArray(r.banners) && r.banners.length > 0 ? r.banners : DEFAULT_BANNERS,
    chatMessages: Array.isArray(r.chatMessages) ? r.chatMessages : [],
    settings: { ...DEFAULT_SETTINGS, ...(r.settings || {}) },
    adminPasswordHash: typeof r.adminPasswordHash === 'string' ? r.adminPasswordHash : null,
  };
}

let memoryStore: AnyRecord = createDefaultStore();

const DAY_MS = 86_400_000;

function processMaturePlanPayouts(store: AnyRecord): { store: AnyRecord; changed: boolean } {
  const now = Date.now();
  let changed = false;
  const users = (store.users || []).map((u: AnyRecord) => {
    const investments = Array.isArray(u.activeInvestments) ? u.activeInvestments : [];
    if (investments.length === 0) return u;
    let userChanged = false;
    let nextBalance = Number(u.balance || 0);
    let nextTxs = Array.isArray(u.transactions) ? u.transactions : [];

    const nextInvestments = investments.map((inv: AnyRecord) => {
      const cycleDays = Number(inv.cycleDays || 0);
      const elapsed = Number(inv.daysElapsed || 0);
      if (cycleDays <= 0 || elapsed >= cycleDays) return inv;

      const anchorMs = Number(inv.lastPayoutAtMs || inv.startedAtMs || 0);
      if (!anchorMs) {
        userChanged = true;
        return { ...inv, startedAtMs: now, lastPayoutAtMs: now };
      }

      const matureCycles = Math.floor((now - anchorMs) / DAY_MS);
      const payableCycles = Math.min(matureCycles, cycleDays - elapsed);
      if (payableCycles <= 0) return inv;

      const payout = Number((payableCycles * Number(inv.dailyIncome || 0)).toFixed(2));
      if (payout > 0) {
        nextBalance = Number((nextBalance + payout).toFixed(2));
        nextTxs = addTransaction(
          { ...u, transactions: nextTxs },
          {
            type: 'bonus',
            title: `Plan Income · ${inv.vip} ${inv.name} (${payableCycles}d)`,
            amount: payout,
            status: 'Completed',
          }
        );
      }
      userChanged = true;
      return {
        ...inv,
        daysElapsed: elapsed + payableCycles,
        lastPayoutAtMs: anchorMs + payableCycles * DAY_MS,
      };
    });

    if (!userChanged) return u;
    changed = true;
    return {
      ...u,
      balance: nextBalance,
      activeInvestments: nextInvestments,
      transactions: nextTxs,
    };
  });

  if (!changed) return { store, changed: false };
  return { store: { ...store, users }, changed: true };
}

async function loadStore(): Promise<{ store: AnyRecord; supabaseError: string | null }> {
  const cfg = getSupabaseEnv();
  const apiKey = cfg.serviceKey || cfg.anonKey;
  let supabaseError: string | null = null;
  if (cfg.url && apiKey) {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/${TABLE_NAME}?id=eq.${ROW_ID}&select=payload`, {
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        supabaseError = `Supabase read failed (${res.status}): check table "${TABLE_NAME}"`;
      } else {
        const rows = (await res.json()) as AnyRecord[];
        if (Array.isArray(rows) && rows[0]?.payload) {
          memoryStore = normalizeStore(rows[0].payload);
        }
      }
    } catch {
      supabaseError = 'Supabase connection failed';
    }
  }
  const processed = processMaturePlanPayouts(memoryStore);
  if (processed.changed) {
    const saved = await saveStore(processed.store);
    return { store: saved.store, supabaseError: saved.supabaseError || supabaseError };
  }
  return { store: memoryStore, supabaseError };
}

async function saveStore(nextRaw: AnyRecord): Promise<{ store: AnyRecord; supabaseError: string | null }> {
  const next = { ...nextRaw, updatedAt: Date.now() };
  memoryStore = next;
  const cfg = getSupabaseEnv();
  const apiKey = cfg.serviceKey || cfg.anonKey;
  if (cfg.url && apiKey) {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/${TABLE_NAME}?on_conflict=id`, {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          id: ROW_ID,
          payload: next,
          updated_at: new Date(next.updatedAt).toISOString(),
        }),
      });
      if (!res.ok) {
        return { store: next, supabaseError: `Supabase write failed (${res.status}): check table "${TABLE_NAME}" & RLS` };
      }
      return { store: next, supabaseError: null };
    } catch {
      return { store: next, supabaseError: 'Supabase write error' };
    }
  }
  return { store: next, supabaseError: null };
}

function sanitizeUser(u: AnyRecord | undefined) {
  if (!u) return null;
  const { passwordHash: _ignored, ...rest } = u;
  return rest;
}

function sanitizeAdminStore(store: AnyRecord, supabaseError: string | null) {
  return {
    activeUserId: store.activeUserId,
    updatedAt: store.updatedAt,
    users: store.users.map(sanitizeUser),
    depositRequests: store.depositRequests,
    withdrawRequests: store.withdrawRequests,
    depositMethods: store.depositMethods,
    plans: store.plans,
    banners: store.banners,
    chatMessages: store.chatMessages,
    settings: store.settings,
    supabaseError: supabaseError || null,
  };
}

function buildPublicTickers(store: AnyRecord) {
  return {
    depositRequests: store.depositRequests.slice(0, 30).map((r: AnyRecord) => ({
      id: r.id,
      userId: r.userId,
      userPhone: maskPhone(r.userPhone),
      amount: r.amount,
      method: r.method,
      status: r.status,
      createdAt: r.createdAt,
    })),
    withdrawRequests: store.withdrawRequests.slice(0, 30).map((r: AnyRecord) => ({
      id: r.id,
      userId: r.userId,
      userPhone: maskPhone(r.userPhone),
      amount: r.amount,
      method: r.method,
      account: '****',
      status: r.status,
      createdAt: r.createdAt,
    })),
  };
}

function addTransaction(user: AnyRecord, tx: AnyRecord) {
  return [
    {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: formatTimestamp(),
    },
    ...(user.transactions || []),
  ];
}

function updateTransactionByRef(
  user: AnyRecord,
  refId: string,
  updates: AnyRecord,
  fallbackTx?: AnyRecord
) {
  const txs: AnyRecord[] = Array.isArray(user.transactions) ? user.transactions : [];
  let found = false;
  const next = txs.map((t) => {
    if (t.refId === refId) {
      found = true;
      return { ...t, ...updates };
    }
    return t;
  });
  if (!found && fallbackTx) {
    return [
      {
        ...fallbackTx,
        refId,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: formatTimestamp(),
      },
      ...next,
    ];
  }
  return next;
}

function createNewUser(
  phone: string,
  userId: string,
  inviteCode: string,
  referredBy: string | undefined,
  passwordHash: string
) {
  return {
    isLoggedIn: true,
    phone,
    userId,
    inviteCode,
    referredBy,
    passwordHash,
    balance: REGISTRATION_BONUS,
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
    transactions: [
      {
        id: `tx-reg-${userId}`,
        type: 'bonus',
        title: 'Registration Bonus',
        amount: REGISTRATION_BONUS,
        status: 'Completed',
        createdAt: formatTimestamp(),
      },
    ],
    checkedInDays: [],
    lastCheckInDate: null,
    lastSpinDate: null,
    claimedTasks: [],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/config', async (_req: Request, res: Response) => {
    const cfg = getSupabaseEnv();
    const { store, supabaseError } = await loadStore();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      supabaseUrl: cfg.url,
      supabaseAnonKey: cfg.anonKey,
      hasServiceRole: Boolean(cfg.serviceKey),
      supabaseConnected: Boolean(cfg.url && (cfg.serviceKey || cfg.anonKey) && !supabaseError),
      supabaseError: supabaseError || null,
      adminConfigured: Boolean(cfg.adminPassword || store.adminPasswordHash),
      adminEnvOverride: Boolean(cfg.adminPassword),
      mode: 'server',
    });
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const cleaned = String(req.body?.phone || '').replace(/\D/g, '');
    const password = String(req.body?.password || '');
    const inviteCode = String(req.body?.inviteCode || '').trim().toUpperCase();
    if (cleaned.length < 7) return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    if (password.length < 4) return res.status(400).json({ error: 'Password must be at least 4 characters.' });

    const phone = `+880 ${cleaned}`;
    const { store } = await loadStore();
    if (store.users.some((u: AnyRecord) => u.phone === phone)) {
      return res.status(409).json({ error: 'This mobile number is already registered. Please Sign In.' });
    }

    const l1 = inviteCode ? store.users.find((u: AnyRecord) => u.inviteCode?.toUpperCase() === inviteCode) : undefined;
    const l2 = l1?.referredBy ? store.users.find((u: AnyRecord) => u.userId === l1.referredBy) : undefined;
    const l3 = l2?.referredBy ? store.users.find((u: AnyRecord) => u.userId === l2.referredBy) : undefined;

    const newId = `${Math.floor(100000 + Math.random() * 899999)}`;
    const newUser = createNewUser(phone, newId, `SR${newId.slice(0, 4)}`, l1?.userId, hashPassword(password));

    const updatedUsers = store.users.map((u: AnyRecord) => {
      if (l1 && u.userId === l1.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level1Members: u.level1Members + 1 };
      if (l2 && u.userId === l2.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level2Members: u.level2Members + 1 };
      if (l3 && u.userId === l3.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level3Members: u.level3Members + 1 };
      return u;
    });

    const saved = await saveStore({ ...store, users: [newUser, ...updatedUsers] });
    const token = signToken({ role: 'user', userId: newId });
    return res.json({
      token,
      user: sanitizeUser(newUser),
      updatedAt: saved.store.updatedAt,
      plans: saved.store.plans,
      banners: saved.store.banners,
      depositMethods: saved.store.depositMethods,
      settings: saved.store.settings,
      chatMessages: [],
      ...buildPublicTickers(saved.store),
    });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const cleaned = String(req.body?.phone || '').replace(/\D/g, '');
    const password = String(req.body?.password || '');
    if (cleaned.length < 7 || password.length < 4) {
      return res.status(400).json({ error: 'Invalid mobile number or password.' });
    }
    const phone = `+880 ${cleaned}`;
    const { store } = await loadStore();
    const user = store.users.find((u: AnyRecord) => u.phone === phone);
    if (!user) return res.status(401).json({ error: 'Account not found. Please register first.' });
    if (user.passwordHash && !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    const token = signToken({ role: 'user', userId: user.userId });
    return res.json({
      token,
      user: sanitizeUser(user),
      updatedAt: store.updatedAt,
      plans: store.plans,
      banners: store.banners,
      depositMethods: store.depositMethods,
      settings: store.settings,
      chatMessages: store.chatMessages.filter((m: AnyRecord) => m.userId === user.userId),
      ...buildPublicTickers(store),
    });
  });

  app.get('/api/user/sync', async (req: Request, res: Response) => {
    const auth = verifyToken(req, 'user');
    if (!auth?.userId) return res.status(401).json({ error: 'Unauthorized' });
    const { store, supabaseError } = await loadStore();
    const since = Number(req.query.since || '0');
    res.setHeader('Cache-Control', 'no-store');
    if (since > 0 && store.updatedAt <= since) {
      return res.json({ unchanged: true, updatedAt: store.updatedAt });
    }
    const user = store.users.find((u: AnyRecord) => u.userId === auth.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({
      user: sanitizeUser(user),
      updatedAt: store.updatedAt,
      plans: store.plans,
      banners: store.banners,
      depositMethods: store.depositMethods,
      settings: store.settings,
      chatMessages: store.chatMessages.filter((m: AnyRecord) => m.userId === user.userId),
      supabaseError: supabaseError || null,
      ...buildPublicTickers(store),
    });
  });

  app.post('/api/user/action', async (req: Request, res: Response) => {
    const auth = verifyToken(req, 'user');
    if (!auth?.userId) return res.status(401).json({ error: 'Unauthorized' });
    const action = String(req.body?.action || '');
    const { store } = await loadStore();
    const user = store.users.find((u: AnyRecord) => u.userId === auth.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const todayKey = getTodayKey();
    let nextStore = store;

    if (action === 'deposit') {
      const amount = Number(req.body?.amount);
      const method = String(req.body?.method || 'bKash').slice(0, 30);
      const trxId = String(req.body?.trxId || '').trim().slice(0, 80);
      const senderNumber = String(req.body?.senderNumber || '').trim().slice(0, 40);
      if (!Number.isFinite(amount) || amount < store.settings.minDeposit) {
        return res.status(400).json({ error: `Minimum deposit is ৳${store.settings.minDeposit}.` });
      }
      const depReq = {
        id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.userId,
        userPhone: user.phone,
        amount: Number(amount.toFixed(2)),
        method,
        trxId: trxId || undefined,
        senderNumber: senderNumber || undefined,
        status: 'Pending',
        createdAt: formatTimestamp(),
      };
      nextStore = {
        ...store,
        depositRequests: [depReq, ...store.depositRequests],
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? { ...u, transactions: addTransaction(u, { refId: depReq.id, type: 'deposit', title: `Recharge Request (${method})`, amount: depReq.amount, method, status: 'Pending' }) }
            : u
        ),
      };
    } else if (action === 'saveBankCard') {
      const method = String(req.body?.method || 'bKash').trim().slice(0, 30);
      const accountName = String(req.body?.accountName || '').trim().slice(0, 80);
      const accountNumber = String(req.body?.accountNumber || '').trim().slice(0, 50);
      if (!accountName || !accountNumber) return res.status(400).json({ error: 'Please fill all bank card fields.' });
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId ? { ...u, bankCard: { method, accountName, accountNumber } } : u
        ),
      };
    } else if (action === 'withdraw') {
      const amount = Number(req.body?.amount);
      if (!user.hasApprovedDeposit) return res.status(400).json({ error: 'Complete at least 1 approved deposit before withdrawing.' });
      if (!user.bankCard) return res.status(400).json({ error: 'Please set up your bank card first.' });
      if (!Number.isFinite(amount) || amount < store.settings.minWithdraw || amount > user.balance) {
        return res.status(400).json({ error: 'Invalid withdrawal amount or insufficient balance.' });
      }
      const wd = {
        id: `wd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.userId,
        userPhone: user.phone,
        amount: Number(amount.toFixed(2)),
        method: user.bankCard.method,
        account: `${user.bankCard.accountName} (${user.bankCard.accountNumber})`,
        status: 'Pending',
        createdAt: formatTimestamp(),
      };
      nextStore = {
        ...store,
        withdrawRequests: [wd, ...store.withdrawRequests],
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance - wd.amount).toFixed(2)),
                transactions: addTransaction(u, { refId: wd.id, type: 'withdraw', title: `Withdrawal Request (${wd.method})`, amount: -wd.amount, method: wd.method, status: 'Pending' }),
              }
            : u
        ),
      };
    } else if (action === 'invest') {
      const plan = store.plans.find((p: AnyRecord) => p.id === req.body?.planId);
      if (!plan) return res.status(404).json({ error: 'Plan not found.' });
      if (plan.price > user.balance) return res.status(400).json({ error: 'Insufficient balance.' });
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance - plan.price).toFixed(2)),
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
                    startedAtMs: Date.now(),
                    lastPayoutAtMs: Date.now(),
                  },
                  ...u.activeInvestments,
                ],
                transactions: addTransaction(u, { type: 'invest', title: `Plan Activated · ${plan.vip} ${plan.name}`, amount: -plan.price, status: 'Completed' }),
              }
            : u
        ),
      };
    } else if (action === 'checkIn') {
      if (user.lastCheckInDate === todayKey) return res.status(400).json({ error: 'Already checked in today.' });
      const missed = user.lastCheckInDate && getDayDiff(user.lastCheckInDate, todayKey) > 1;
      const baseDays: number[] = missed ? [] : user.checkedInDays || [];
      const nextDay = Math.min(CHECK_IN_REWARDS.length, baseDays.length + 1);
      const rewardObj = CHECK_IN_REWARDS.find((r) => r.day === nextDay) || CHECK_IN_REWARDS[0];
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance + rewardObj.reward).toFixed(2)),
                checkedInDays: baseDays.includes(rewardObj.day) ? baseDays : [...baseDays, rewardObj.day],
                lastCheckInDate: todayKey,
                transactions: addTransaction(u, { type: 'checkin', title: `Daily Check-in · Day ${rewardObj.day}`, amount: rewardObj.reward, status: 'Completed' }),
              }
            : u
        ),
      };
    } else if (action === 'claimTask') {
      const taskId = String(req.body?.taskId || '');
      const taskIdx = DAILY_TASKS.findIndex((t) => t.id === taskId);
      if (taskIdx < 0) return res.status(404).json({ error: 'Task not found.' });
      const task = DAILY_TASKS[taskIdx];
      if ((user.claimedTasks || []).includes(task.id)) return res.status(400).json({ error: 'Already claimed.' });
      if (taskIdx > 0 && !(user.claimedTasks || []).includes(DAILY_TASKS[taskIdx - 1].id)) {
        return res.status(400).json({ error: 'Complete the previous task first.' });
      }
      const done = task.type === 'deposit' ? Boolean(user.hasApprovedDeposit) : (user.level1Members || 0) >= task.target;
      if (!done) return res.status(400).json({ error: 'Task requirement not completed yet.' });
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance + task.reward).toFixed(2)),
                claimedTasks: [...(u.claimedTasks || []), task.id],
                transactions: addTransaction(u, { type: 'task', title: `Task Bonus · ${task.title}`, amount: task.reward, status: 'Completed' }),
              }
            : u
        ),
      };
    } else if (action === 'spin') {
      if (user.lastSpinDate === todayKey) return res.status(400).json({ error: 'Daily spin already used.' });
      const reqVal = Number(req.body?.reward);
      const reward = SPIN_VALUES.includes(reqVal) ? reqVal : SPIN_VALUES[Math.floor(Math.random() * SPIN_VALUES.length)];
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === user.userId
            ? {
                ...u,
                balance: Number((u.balance + reward).toFixed(2)),
                lastSpinDate: todayKey,
                transactions: reward > 0 ? addTransaction(u, { type: 'spin', title: 'Lucky Spin Reward', amount: reward, status: 'Completed' }) : u.transactions,
              }
            : u
        ),
      };
    } else if (action === 'sendMessage') {
      const text = String(req.body?.text || '').trim().slice(0, 1000);
      if (!text) return res.status(400).json({ error: 'Message cannot be empty.' });
      const nowMs = Date.now();
      const hasPriorUserMsg = store.chatMessages.some(
        (m: AnyRecord) => m.userId === user.userId && m.sender === 'user'
      );
      const userMsg = {
        id: `msg-${nowMs}-${Math.random().toString(36).slice(2, 5)}`,
        userId: user.userId,
        userPhone: user.phone,
        sender: 'user',
        text,
        createdAt: formatTimestamp(),
      };
      const newMessages = [userMsg];
      if (!hasPriorUserMsg) {
        newMessages.push({
          id: `msg-auto-${nowMs + 1}-${Math.random().toString(36).slice(2, 5)}`,
          userId: user.userId,
          userPhone: user.phone,
          sender: 'admin',
          text: 'হেলো প্রিয় সদস্য আপনাকে shiprocket apps এ স্বাগতম আমি আপনাকে কিভাবে সহায়তা করতে পারি',
          createdAt: formatTimestamp(),
        });
      }
      nextStore = {
        ...store,
        chatMessages: [...store.chatMessages, ...newMessages],
      };
    } else {
      return res.status(400).json({ error: 'Unknown action.' });
    }

    const saved = await saveStore(nextStore);
    const updatedUser = saved.store.users.find((u: AnyRecord) => u.userId === user.userId);
    return res.json({
      user: sanitizeUser(updatedUser),
      updatedAt: saved.store.updatedAt,
      plans: saved.store.plans,
      banners: saved.store.banners,
      depositMethods: saved.store.depositMethods,
      settings: saved.store.settings,
      chatMessages: saved.store.chatMessages.filter((m: AnyRecord) => m.userId === user.userId),
      ...buildPublicTickers(saved.store),
    });
  });

  app.get('/api/admin/status', async (req: Request, res: Response) => {
    const cfg = getSupabaseEnv();
    const { store, supabaseError } = await loadStore();
    const auth = verifyToken(req, 'admin');
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: Boolean(cfg.adminPassword || store.adminPasswordHash),
      envOverride: Boolean(cfg.adminPassword),
      authenticated: Boolean(auth),
      supabaseConnected: Boolean(cfg.url && (cfg.serviceKey || cfg.anonKey) && !supabaseError),
      supabaseError: supabaseError || null,
    });
  });

  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const cfg = getSupabaseEnv();
    if (cfg.adminPassword) {
      return res.status(403).json({ error: 'Admin password is already managed by server environment variable.' });
    }
    const { store } = await loadStore();
    if (store.adminPasswordHash) {
      return res.status(403).json({ error: 'Admin password has already been claimed. Please sign in.' });
    }
    const password = String(req.body?.password || '');
    if (password.length < 6) return res.status(400).json({ error: 'Admin password must be at least 6 characters.' });
    await saveStore({ ...store, adminPasswordHash: hashPassword(password) });
    return res.json({ token: signToken({ role: 'admin' }), authenticated: true });
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const cfg = getSupabaseEnv();
    const password = String(req.body?.password || '');
    if (!password) return res.status(400).json({ error: 'Enter admin password.' });

    const { store } = await loadStore();
    let ok = false;
    if (cfg.adminPassword) {
      ok = safeCompare(password, cfg.adminPassword);
    } else if (store.adminPasswordHash) {
      ok = verifyPassword(password, store.adminPasswordHash);
    } else {
      return res.status(400).json({ error: 'Admin password is not configured yet.' });
    }
    if (!ok) return res.status(401).json({ error: 'Incorrect admin password.' });
    return res.json({ token: signToken({ role: 'admin' }), authenticated: true });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/store', async (req: Request, res: Response) => {
    const auth = verifyToken(req, 'admin');
    if (!auth) return res.status(401).json({ error: 'Unauthorized' });
    const { store, supabaseError } = await loadStore();
    const since = Number(req.query.since || '0');
    res.setHeader('Cache-Control', 'no-store');
    if (since > 0 && store.updatedAt <= since) {
      return res.json({ unchanged: true, updatedAt: store.updatedAt });
    }
    return res.json(sanitizeAdminStore(store, supabaseError));
  });

  app.post('/api/admin/action', async (req: Request, res: Response) => {
    const auth = verifyToken(req, 'admin');
    if (!auth) return res.status(401).json({ error: 'Unauthorized' });
    const action = String(req.body?.action || '');
    const { store } = await loadStore();
    let nextStore = store;

    if (action === 'getVisitUserToken') {
      const userId = String(req.body?.userId || '');
      const user = store.users.find((u: AnyRecord) => u.userId === userId);
      if (!user) return res.status(404).json({ error: 'User not found.' });
      return res.json({
        token: signToken({ role: 'user', userId: user.userId }),
        user: sanitizeUser(user),
        chatMessages: store.chatMessages.filter((m: AnyRecord) => m.userId === user.userId),
        plans: store.plans,
        banners: store.banners,
        depositMethods: store.depositMethods,
        settings: store.settings,
        updatedAt: store.updatedAt,
        ...buildPublicTickers(store),
      });
    }

    if (action === 'approveDeposit') {
      const requestId = String(req.body?.requestId || '');
      const dep = store.depositRequests.find((r: AnyRecord) => r.id === requestId);
      if (!dep || dep.status !== 'Pending') return res.status(400).json({ error: 'Deposit request not pending.' });
      const depositor = store.users.find((u: AnyRecord) => u.userId === dep.userId);
      const l1 = depositor?.referredBy ? store.users.find((u: AnyRecord) => u.userId === depositor.referredBy) : undefined;
      const l2 = l1?.referredBy ? store.users.find((u: AnyRecord) => u.userId === l1.referredBy) : undefined;
      const l3 = l2?.referredBy ? store.users.find((u: AnyRecord) => u.userId === l2.referredBy) : undefined;
      const r1 = Number(((dep.amount * store.settings.level1Rate) / 100).toFixed(2));
      const r2 = Number(((dep.amount * store.settings.level2Rate) / 100).toFixed(2));
      const r3 = Number(((dep.amount * store.settings.level3Rate) / 100).toFixed(2));
      const today = getTodayKey();
      nextStore = {
        ...store,
        depositRequests: store.depositRequests.map((r: AnyRecord) => (r.id === requestId ? { ...r, status: 'Approved' } : r)),
        users: store.users.map((u: AnyRecord) => {
          if (u.userId === dep.userId) {
            return {
              ...u,
              hasApprovedDeposit: true,
              balance: Number((u.balance + dep.amount).toFixed(2)),
              transactions: updateTransactionByRef(
                u,
                requestId,
                { status: 'Approved', title: 'Recharge Approved by Admin' },
                { type: 'deposit', title: 'Recharge Approved by Admin', amount: dep.amount, method: dep.method, status: 'Approved' }
              ),
            };
          }
          if (l1 && u.userId === l1.userId && r1 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r1).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r1).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r1).toFixed(2)),
              todayBonusDate: today,
              level1Deposit: Number((u.level1Deposit + dep.amount).toFixed(2)),
              level1Earned: Number((u.level1Earned + r1).toFixed(2)),
              transactions: addTransaction(u, { type: 'commission', title: `Level 1 Commission (${store.settings.level1Rate}%)`, amount: r1, status: 'Completed' }),
            };
          }
          if (l2 && u.userId === l2.userId && r2 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r2).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r2).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r2).toFixed(2)),
              todayBonusDate: today,
              level2Deposit: Number((u.level2Deposit + dep.amount).toFixed(2)),
              level2Earned: Number((u.level2Earned + r2).toFixed(2)),
              transactions: addTransaction(u, { type: 'commission', title: `Level 2 Commission (${store.settings.level2Rate}%)`, amount: r2, status: 'Completed' }),
            };
          }
          if (l3 && u.userId === l3.userId && r3 > 0) {
            return {
              ...u,
              balance: Number((u.balance + r3).toFixed(2)),
              commissionBonus: Number((u.commissionBonus + r3).toFixed(2)),
              todayBonus: Number(((u.todayBonusDate === today ? u.todayBonus : 0) + r3).toFixed(2)),
              todayBonusDate: today,
              level3Deposit: Number((u.level3Deposit + dep.amount).toFixed(2)),
              level3Earned: Number((u.level3Earned + r3).toFixed(2)),
              transactions: addTransaction(u, { type: 'commission', title: `Level 3 Commission (${store.settings.level3Rate}%)`, amount: r3, status: 'Completed' }),
            };
          }
          return u;
        }),
      };
    } else if (action === 'rejectDeposit') {
      const requestId = String(req.body?.requestId || '');
      const dep = store.depositRequests.find((r: AnyRecord) => r.id === requestId);
      if (!dep || dep.status !== 'Pending') return res.status(400).json({ error: 'Deposit request not pending.' });
      nextStore = {
        ...store,
        depositRequests: store.depositRequests.map((r: AnyRecord) => (r.id === requestId ? { ...r, status: 'Rejected' } : r)),
        users: store.users.map((u: AnyRecord) =>
          u.userId === dep.userId
            ? {
                ...u,
                transactions: updateTransactionByRef(
                  u,
                  requestId,
                  { status: 'Rejected', title: 'Recharge Rejected by Admin' },
                  { type: 'deposit', title: 'Recharge Rejected by Admin', amount: dep.amount, method: dep.method, status: 'Rejected' }
                ),
              }
            : u
        ),
      };
    } else if (action === 'approveWithdraw') {
      const requestId = String(req.body?.requestId || '');
      const wd = store.withdrawRequests.find((r: AnyRecord) => r.id === requestId);
      if (!wd || wd.status !== 'Pending') return res.status(400).json({ error: 'Withdrawal request not pending.' });
      nextStore = {
        ...store,
        withdrawRequests: store.withdrawRequests.map((r: AnyRecord) => (r.id === requestId ? { ...r, status: 'Approved' } : r)),
        users: store.users.map((u: AnyRecord) =>
          u.userId === wd.userId
            ? {
                ...u,
                transactions: updateTransactionByRef(
                  u,
                  requestId,
                  { status: 'Approved', title: 'Withdrawal Approved by Admin' },
                  { type: 'withdraw', title: 'Withdrawal Approved by Admin', amount: -wd.amount, method: wd.method, status: 'Approved' }
                ),
              }
            : u
        ),
      };
    } else if (action === 'rejectWithdraw') {
      const requestId = String(req.body?.requestId || '');
      const wd = store.withdrawRequests.find((r: AnyRecord) => r.id === requestId);
      if (!wd || wd.status !== 'Pending') return res.status(400).json({ error: 'Withdrawal request not pending.' });
      nextStore = {
        ...store,
        withdrawRequests: store.withdrawRequests.map((r: AnyRecord) => (r.id === requestId ? { ...r, status: 'Rejected' } : r)),
        users: store.users.map((u: AnyRecord) => {
          if (u.userId !== wd.userId) return u;
          const updatedTxs = updateTransactionByRef(
            u,
            requestId,
            { status: 'Rejected', title: 'Withdrawal Rejected (Refunded)' },
            { type: 'withdraw', title: 'Withdrawal Rejected (Refunded)', amount: wd.amount, method: wd.method, status: 'Rejected' }
          );
          return {
            ...u,
            balance: Number((u.balance + wd.amount).toFixed(2)),
            transactions: updatedTxs,
          };
        }),
      };
    } else if (action === 'adjustBalance') {
      const userId = String(req.body?.userId || '');
      const delta = Number(req.body?.delta);
      const note = String(req.body?.note || 'Admin Balance Adjustment').slice(0, 120);
      if (!Number.isFinite(delta) || delta === 0) return res.status(400).json({ error: 'Invalid amount.' });
      nextStore = {
        ...store,
        users: store.users.map((u: AnyRecord) =>
          u.userId === userId
            ? {
                ...u,
                balance: Math.max(0, Number((u.balance + delta).toFixed(2))),
                transactions: addTransaction(u, { type: delta >= 0 ? 'deposit' : 'withdraw', title: note, amount: delta, status: 'Completed' }),
              }
            : u
        ),
      };
    } else if (action === 'adminReply') {
      const userId = String(req.body?.userId || '');
      const text = String(req.body?.text || '').trim().slice(0, 1000);
      if (!userId || !text) return res.status(400).json({ error: 'Reply cannot be empty.' });
      const user = store.users.find((u: AnyRecord) => u.userId === userId);
      nextStore = {
        ...store,
        chatMessages: [
          ...store.chatMessages,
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
    } else if (action === 'saveDepositMethods' && Array.isArray(req.body?.depositMethods)) {
      const cleanMethods = sanitizeDepositMethods(req.body.depositMethods);
      if (cleanMethods.length === 0) return res.status(400).json({ error: 'Keep at least one valid deposit method.' });
      nextStore = { ...store, depositMethods: cleanMethods };
    } else if (action === 'savePlans' && Array.isArray(req.body?.plans)) {
      nextStore = { ...store, plans: req.body.plans.slice(0, 50) };
    } else if (action === 'saveBanners' && Array.isArray(req.body?.banners)) {
      const safeBanners = req.body.banners.filter((b: AnyRecord) => isSafeBannerSrc(b?.src)).slice(0, 12);
      if (safeBanners.length === 0) return res.status(400).json({ error: 'Provide at least one valid banner image URL.' });
      nextStore = { ...store, banners: safeBanners };
    } else if (action === 'saveSettings' && req.body?.settings && typeof req.body.settings === 'object') {
      const s = req.body.settings;
      nextStore = {
        ...store,
        settings: {
          minDeposit: Math.max(1, Number(s.minDeposit) || DEFAULT_SETTINGS.minDeposit),
          minWithdraw: Math.max(1, Number(s.minWithdraw) || DEFAULT_SETTINGS.minWithdraw),
          level1Rate: Math.max(0, Math.min(100, Number(s.level1Rate) ?? DEFAULT_SETTINGS.level1Rate)),
          level2Rate: Math.max(0, Math.min(100, Number(s.level2Rate) ?? DEFAULT_SETTINGS.level2Rate)),
          level3Rate: Math.max(0, Math.min(100, Number(s.level3Rate) ?? DEFAULT_SETTINGS.level3Rate)),
          siteNotice: String(s.siteNotice || '').slice(0, 300),
          supportNote: String(s.supportNote || '').slice(0, 200),
          telegramLink: isSafeHttpUrl(s.telegramLink) ? String(s.telegramLink).trim() : DEFAULT_SETTINGS.telegramLink,
        },
      };
    } else {
      return res.status(400).json({ error: 'Unknown admin action.' });
    }

    const saved = await saveStore(nextStore);
    return res.json(sanitizeAdminStore(saved.store, saved.supabaseError));
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
