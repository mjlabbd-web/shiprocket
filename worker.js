// Cloudflare Worker entry point for shiprocket dashboard
// Deploy with: npm run build && npx wrangler deploy
// Add these Variables/Secrets in Cloudflare Worker Settings -> Variables and Secrets:
//   SUPABASE_URL
//   SUPABASE_ANON_KEY
//   SUPABASE_SERVICE_ROLE_KEY
//   ADMIN_PASSWORD (optional; if unset, /admin shows a one-time setup screen)

const TABLE_NAME = 'shiprocket_store';
const ROW_ID = 'main';
const REGISTRATION_BONUS = 200;

const PLAN_IMAGES = {
  'vip1-becss': '/src/assets/images/plan_vip1_ship_1798159209248.jpg',
  'vip2-biomass': '/src/assets/images/plan_vip2_jet_1798159211203.jpg',
  'vip3-hydro': '/src/assets/images/plan_vip3_vessel_1798159211229.jpg',
  'vip4-solar': '/src/assets/images/plan_vip4_aircargo_1798159211256.jpg',
  'vip5-wind': '/src/assets/images/plan_vip5_fleet_1798159210501.jpg',
};

const getPlanImage = (planId, vip) => {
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

const encoder = new TextEncoder();
let memoryStore = null;
let ephemeralSigningKey = null;

const getTodayKey = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const getDayDiff = (from, to) => Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86400000);
const formatTimestamp = () =>
  new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Dhaka',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 6) return '****';
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}

function isSafeBannerSrc(src) {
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

function isSafeHttpUrl(val) {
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

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return `pbkdf2:${toBase64Url(salt)}:${toBase64Url(new Uint8Array(bits))}`;
}

async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('pbkdf2:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  try {
    const salt = fromBase64Url(parts[1]);
    const expected = parts[2];
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
    return timingSafeEqual(toBase64Url(new Uint8Array(bits)), expected);
  } catch {
    return false;
  }
}

function getSigningSeed(env) {
  const seed = (env.SESSION_SECRET || '').trim();
  if (seed) return seed;
  const combined = `${env.SUPABASE_SERVICE_ROLE_KEY || ''}:${env.ADMIN_PASSWORD || ''}`.trim();
  if (combined !== ':') return `shiprocket-derived:${combined}`;
  if (!ephemeralSigningKey) {
    ephemeralSigningKey = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  }
  return ephemeralSigningKey;
}

async function signToken(payload, env) {
  const body = toBase64Url(encoder.encode(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })));
  const key = await crypto.subtle.importKey('raw', encoder.encode(getSigningSeed(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(body)));
  return `${body}.${toBase64Url(sig)}`;
}

async function verifyToken(request, env, expectedRole) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  try {
    const key = await crypto.subtle.importKey('raw', encoder.encode(getSigningSeed(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const expectedSig = toBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(body))));
    if (!timingSafeEqual(sig, expectedSig)) return null;
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(body)));
    if (!data || typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    if (expectedRole && data.role !== expectedRole) return null;
    return data;
  } catch {
    return null;
  }
}

function createDefaultStore() {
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

function sanitizeDepositMethods(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 20)
    .map((m, idx) => ({
      id: String(m?.id || `method-${idx + 1}`).trim().slice(0, 40),
      name: String(m?.name || 'Wallet').trim().slice(0, 40),
      number: String(m?.number || '').trim().slice(0, 80),
      label: String(m?.label || `${m?.name || 'Wallet'} Number`).trim().slice(0, 80),
      enabled: Boolean(m?.enabled !== false),
    }))
    .filter((m) => m.id && m.name);
}

function normalizeStore(raw) {
  const base = createDefaultStore();
  if (!raw || typeof raw !== 'object') return base;
  const sanitizedMethods = sanitizeDepositMethods(raw.depositMethods);
  const rawPlans = Array.isArray(raw.plans) && raw.plans.length > 0 ? raw.plans : DEFAULT_PLANS;
  return {
    activeUserId: typeof raw.activeUserId === 'string' ? raw.activeUserId : '',
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    users: Array.isArray(raw.users) ? raw.users : [],
    depositRequests: Array.isArray(raw.depositRequests) ? raw.depositRequests : [],
    withdrawRequests: Array.isArray(raw.withdrawRequests) ? raw.withdrawRequests : [],
    depositMethods: sanitizedMethods.length > 0 ? sanitizedMethods : DEFAULT_DEPOSIT_METHODS,
    plans: rawPlans.map((p) => ({
      ...p,
      image: typeof p?.image === 'string' && p.image.trim() ? p.image : getPlanImage(String(p?.id || ''), String(p?.vip || '')),
    })),
    banners: Array.isArray(raw.banners) && raw.banners.length > 0 ? raw.banners : DEFAULT_BANNERS,
    chatMessages: Array.isArray(raw.chatMessages) ? raw.chatMessages : [],
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
    adminPasswordHash: typeof raw.adminPasswordHash === 'string' ? raw.adminPasswordHash : null,
  };
}

function getSupabaseEnv(env) {
  const url = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const adminPassword = (env.ADMIN_PASSWORD || '').trim();
  const validUrl = /^https?:\/\//i.test(url) && !url.includes('YOUR_PROJECT_ID');
  return {
    url: validUrl ? url : '',
    anonKey: anonKey && !anonKey.includes('YOUR_SUPABASE_ANON_KEY') ? anonKey : '',
    serviceKey: serviceKey && !serviceKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY') ? serviceKey : '',
    adminPassword,
  };
}

const DAY_MS = 86_400_000;

function processMaturePlanPayouts(store) {
  const now = Date.now();
  let changed = false;
  const users = (store.users || []).map((u) => {
    const investments = Array.isArray(u.activeInvestments) ? u.activeInvestments : [];
    if (investments.length === 0) return u;
    let userChanged = false;
    let nextBalance = Number(u.balance || 0);
    let nextTxs = Array.isArray(u.transactions) ? u.transactions : [];

    const nextInvestments = investments.map((inv) => {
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

async function loadStore(env) {
  const cfg = getSupabaseEnv(env);
  const apiKey = cfg.serviceKey || cfg.anonKey;
  let supabaseError = null;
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
        const rows = await res.json();
        if (Array.isArray(rows) && rows[0]?.payload) {
          memoryStore = normalizeStore(rows[0].payload);
        }
      }
    } catch {
      supabaseError = 'Supabase connection failed';
    }
  }
  if (!memoryStore) memoryStore = createDefaultStore();
  const processed = processMaturePlanPayouts(memoryStore);
  if (processed.changed) {
    const saved = await saveStore(env, processed.store);
    return { store: saved.store, supabaseError: saved.supabaseError || supabaseError };
  }
  return { store: memoryStore, supabaseError };
}

async function saveStore(env, store) {
  const next = { ...store, updatedAt: Date.now() };
  memoryStore = next;
  const cfg = getSupabaseEnv(env);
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

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, ...rest } = u;
  return rest;
}

function sanitizeAdminStore(store, supabaseError) {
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

function buildPublicTickers(store) {
  return {
    depositRequests: store.depositRequests.slice(0, 30).map((r) => ({
      id: r.id,
      userId: r.userId,
      userPhone: maskPhone(r.userPhone),
      amount: r.amount,
      method: r.method,
      status: r.status,
      createdAt: r.createdAt,
    })),
    withdrawRequests: store.withdrawRequests.slice(0, 30).map((r) => ({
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

function addTransaction(user, tx) {
  return [
    {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: formatTimestamp(),
    },
    ...(user.transactions || []),
  ];
}

function updateTransactionByRef(user, refId, updates, fallbackTx) {
  const txs = Array.isArray(user.transactions) ? user.transactions : [];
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

function createNewUser(phone, userId, inviteCode, referredBy, passwordHash) {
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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (!path.startsWith('/api/')) {
      if (env.ASSETS) {
        const res = await env.ASSETS.fetch(request);
        if (res.status === 404 && !path.includes('.')) {
          return env.ASSETS.fetch(new Request(new URL('/index.html', url.origin), request));
        }
        return res;
      }
      return new Response('Worker assets binding missing', { status: 500 });
    }

    const cfg = getSupabaseEnv(env);

    // GET /api/config
    if (path === '/api/config' && request.method === 'GET') {
      const { store, supabaseError } = await loadStore(env);
      return json({
        supabaseUrl: cfg.url,
        supabaseAnonKey: cfg.anonKey,
        hasServiceRole: Boolean(cfg.serviceKey),
        supabaseConnected: Boolean(cfg.url && (cfg.serviceKey || cfg.anonKey) && !supabaseError),
        supabaseError: supabaseError || null,
        adminConfigured: Boolean(cfg.adminPassword || store.adminPasswordHash),
        adminEnvOverride: Boolean(cfg.adminPassword),
        mode: 'worker',
      });
    }

    // POST /api/auth/register
    if (path === '/api/auth/register' && request.method === 'POST') {
      const body = await readJson(request);
      const cleaned = String(body?.phone || '').replace(/\D/g, '');
      const password = String(body?.password || '');
      const inviteCode = String(body?.inviteCode || '').trim().toUpperCase();
      if (cleaned.length < 7) return json({ error: 'Please enter a valid mobile number.' }, 400);
      if (password.length < 4) return json({ error: 'Password must be at least 4 characters.' }, 400);

      const phone = `+880 ${cleaned}`;
      const { store } = await loadStore(env);
      if (store.users.some((u) => u.phone === phone)) {
        return json({ error: 'This mobile number is already registered. Please Sign In.' }, 409);
      }

      const l1 = inviteCode ? store.users.find((u) => u.inviteCode?.toUpperCase() === inviteCode) : undefined;
      const l2 = l1?.referredBy ? store.users.find((u) => u.userId === l1.referredBy) : undefined;
      const l3 = l2?.referredBy ? store.users.find((u) => u.userId === l2.referredBy) : undefined;

      const newId = `${Math.floor(100000 + Math.random() * 899999)}`;
      const passwordHash = await hashPassword(password);
      const newUser = createNewUser(phone, newId, `SR${newId.slice(0, 4)}`, l1?.userId, passwordHash);

      const updatedUsers = store.users.map((u) => {
        if (l1 && u.userId === l1.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level1Members: u.level1Members + 1 };
        if (l2 && u.userId === l2.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level2Members: u.level2Members + 1 };
        if (l3 && u.userId === l3.userId) return { ...u, totalPromotions: u.totalPromotions + 1, level3Members: u.level3Members + 1 };
        return u;
      });

      const saved = await saveStore(env, { ...store, users: [newUser, ...updatedUsers] });
      const token = await signToken({ role: 'user', userId: newId }, env);
      return json({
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
    }

    // POST /api/auth/login
    if (path === '/api/auth/login' && request.method === 'POST') {
      const body = await readJson(request);
      const cleaned = String(body?.phone || '').replace(/\D/g, '');
      const password = String(body?.password || '');
      if (cleaned.length < 7 || password.length < 4) {
        return json({ error: 'Invalid mobile number or password.' }, 400);
      }

      const phone = `+880 ${cleaned}`;
      const { store } = await loadStore(env);
      const user = store.users.find((u) => u.phone === phone);
      if (!user) return json({ error: 'Account not found. Please register first.' }, 401);

      if (user.passwordHash) {
        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return json({ error: 'Incorrect password.' }, 401);
      }

      const token = await signToken({ role: 'user', userId: user.userId }, env);
      return json({
        token,
        user: sanitizeUser(user),
        updatedAt: store.updatedAt,
        plans: store.plans,
        banners: store.banners,
        depositMethods: store.depositMethods,
        settings: store.settings,
        chatMessages: store.chatMessages.filter((m) => m.userId === user.userId),
        ...buildPublicTickers(store),
      });
    }

    // GET /api/user/sync
    if (path === '/api/user/sync' && request.method === 'GET') {
      const auth = await verifyToken(request, env, 'user');
      if (!auth?.userId) return json({ error: 'Unauthorized' }, 401);
      const { store, supabaseError } = await loadStore(env);
      const since = Number(url.searchParams.get('since') || '0');
      if (since > 0 && store.updatedAt <= since) {
        return json({ unchanged: true, updatedAt: store.updatedAt });
      }
      const user = store.users.find((u) => u.userId === auth.userId);
      if (!user) return json({ error: 'User not found' }, 404);
      return json({
        user: sanitizeUser(user),
        updatedAt: store.updatedAt,
        plans: store.plans,
        banners: store.banners,
        depositMethods: store.depositMethods,
        settings: store.settings,
        chatMessages: store.chatMessages.filter((m) => m.userId === user.userId),
        supabaseError: supabaseError || null,
        ...buildPublicTickers(store),
      });
    }

    // POST /api/user/action
    if (path === '/api/user/action' && request.method === 'POST') {
      const auth = await verifyToken(request, env, 'user');
      if (!auth?.userId) return json({ error: 'Unauthorized' }, 401);
      const body = await readJson(request);
      const action = String(body?.action || '');
      const { store } = await loadStore(env);
      const user = store.users.find((u) => u.userId === auth.userId);
      if (!user) return json({ error: 'User not found' }, 404);

      const todayKey = getTodayKey();
      let nextStore = store;

      if (action === 'deposit') {
        const amount = Number(body?.amount);
        const method = String(body?.method || 'bKash').slice(0, 30);
        const trxId = String(body?.trxId || '').trim().slice(0, 80);
        const senderNumber = String(body?.senderNumber || '').trim().slice(0, 40);
        if (!Number.isFinite(amount) || amount < store.settings.minDeposit) {
          return json({ error: `Minimum deposit is ৳${store.settings.minDeposit}.` }, 400);
        }
        const req = {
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
          depositRequests: [req, ...store.depositRequests],
          users: store.users.map((u) =>
            u.userId === user.userId
              ? { ...u, transactions: addTransaction(u, { refId: req.id, type: 'deposit', title: `Recharge Request (${method})`, amount: req.amount, method, status: 'Pending' }) }
              : u
          ),
        };
      } else if (action === 'saveBankCard') {
        const method = String(body?.method || 'bKash').trim().slice(0, 30);
        const accountName = String(body?.accountName || '').trim().slice(0, 80);
        const accountNumber = String(body?.accountNumber || '').trim().slice(0, 50);
        if (!accountName || !accountNumber) return json({ error: 'Please fill all bank card fields.' }, 400);
        nextStore = {
          ...store,
          users: store.users.map((u) =>
            u.userId === user.userId ? { ...u, bankCard: { method, accountName, accountNumber } } : u
          ),
        };
      } else if (action === 'withdraw') {
        const amount = Number(body?.amount);
        if (!user.hasApprovedDeposit) return json({ error: 'Complete at least 1 approved deposit before withdrawing.' }, 400);
        if (!user.bankCard) return json({ error: 'Please set up your bank card first.' }, 400);
        if (!Number.isFinite(amount) || amount < store.settings.minWithdraw || amount > user.balance) {
          return json({ error: 'Invalid withdrawal amount or insufficient balance.' }, 400);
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
          users: store.users.map((u) =>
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
        const plan = store.plans.find((p) => p.id === body?.planId);
        if (!plan) return json({ error: 'Plan not found.' }, 404);
        if (plan.price > user.balance) return json({ error: 'Insufficient balance.' }, 400);
        nextStore = {
          ...store,
          users: store.users.map((u) =>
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
        if (user.lastCheckInDate === todayKey) return json({ error: 'Already checked in today.' }, 400);
        const missed = user.lastCheckInDate && getDayDiff(user.lastCheckInDate, todayKey) > 1;
        const baseDays = missed ? [] : user.checkedInDays || [];
        const nextDay = Math.min(CHECK_IN_REWARDS.length, baseDays.length + 1);
        const rewardObj = CHECK_IN_REWARDS.find((r) => r.day === nextDay) || CHECK_IN_REWARDS[0];
        nextStore = {
          ...store,
          users: store.users.map((u) =>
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
        const taskId = String(body?.taskId || '');
        const taskIdx = DAILY_TASKS.findIndex((t) => t.id === taskId);
        if (taskIdx < 0) return json({ error: 'Task not found.' }, 404);
        const task = DAILY_TASKS[taskIdx];
        if ((user.claimedTasks || []).includes(task.id)) return json({ error: 'Already claimed.' }, 400);
        if (taskIdx > 0 && !(user.claimedTasks || []).includes(DAILY_TASKS[taskIdx - 1].id)) {
          return json({ error: 'Complete the previous task first.' }, 400);
        }
        const done = task.type === 'deposit' ? Boolean(user.hasApprovedDeposit) : (user.level1Members || 0) >= task.target;
        if (!done) return json({ error: 'Task requirement not completed yet.' }, 400);
        nextStore = {
          ...store,
          users: store.users.map((u) =>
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
        if (user.lastSpinDate === todayKey) return json({ error: 'Daily spin already used.' }, 400);
        const reqVal = Number(body?.reward);
        const reward = SPIN_VALUES.includes(reqVal) ? reqVal : SPIN_VALUES[Math.floor(Math.random() * SPIN_VALUES.length)];
        nextStore = {
          ...store,
          users: store.users.map((u) =>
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
        const text = String(body?.text || '').trim().slice(0, 1000);
        if (!text) return json({ error: 'Message cannot be empty.' }, 400);
        const nowMs = Date.now();
        const hasPriorUserMsg = store.chatMessages.some(
          (m) => m.userId === user.userId && m.sender === 'user'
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
        return json({ error: 'Unknown action.' }, 400);
      }

      const saved = await saveStore(env, nextStore);
      const updatedUser = saved.store.users.find((u) => u.userId === user.userId);
      return json({
        user: sanitizeUser(updatedUser),
        updatedAt: saved.store.updatedAt,
        plans: saved.store.plans,
        banners: saved.store.banners,
        depositMethods: saved.store.depositMethods,
        settings: saved.store.settings,
        chatMessages: saved.store.chatMessages.filter((m) => m.userId === user.userId),
        ...buildPublicTickers(saved.store),
      });
    }

    // GET /api/admin/status
    if (path === '/api/admin/status' && request.method === 'GET') {
      const { store, supabaseError } = await loadStore(env);
      const auth = await verifyToken(request, env, 'admin');
      return json({
        configured: Boolean(cfg.adminPassword || store.adminPasswordHash),
        envOverride: Boolean(cfg.adminPassword),
        authenticated: Boolean(auth),
        supabaseConnected: Boolean(cfg.url && (cfg.serviceKey || cfg.anonKey) && !supabaseError),
        supabaseError: supabaseError || null,
      });
    }

    // POST /api/admin/setup (one-time claim when ADMIN_PASSWORD env is unset)
    if (path === '/api/admin/setup' && request.method === 'POST') {
      if (cfg.adminPassword) {
        return json({ error: 'Admin password is already managed by server environment variable.' }, 403);
      }
      const { store } = await loadStore(env);
      if (store.adminPasswordHash) {
        return json({ error: 'Admin password has already been claimed. Please sign in.' }, 403);
      }
      const body = await readJson(request);
      const password = String(body?.password || '');
      if (password.length < 6) return json({ error: 'Admin password must be at least 6 characters.' }, 400);
      const hash = await hashPassword(password);
      await saveStore(env, { ...store, adminPasswordHash: hash });
      const token = await signToken({ role: 'admin' }, env);
      return json({ token, authenticated: true });
    }

    // POST /api/admin/login
    if (path === '/api/admin/login' && request.method === 'POST') {
      const body = await readJson(request);
      const password = String(body?.password || '');
      if (!password) return json({ error: 'Enter admin password.' }, 400);

      const { store } = await loadStore(env);
      let ok = false;
      if (cfg.adminPassword) {
        ok = timingSafeEqual(password, cfg.adminPassword);
      } else if (store.adminPasswordHash) {
        ok = await verifyPassword(password, store.adminPasswordHash);
      } else {
        return json({ error: 'Admin password is not configured yet.' }, 400);
      }

      if (!ok) return json({ error: 'Incorrect admin password.' }, 401);
      const token = await signToken({ role: 'admin' }, env);
      return json({ token, authenticated: true });
    }

    // POST /api/admin/logout
    if (path === '/api/admin/logout' && request.method === 'POST') {
      return json({ ok: true });
    }

    // GET /api/store (Admin-only full live store)
    if (path === '/api/store' && request.method === 'GET') {
      const auth = await verifyToken(request, env, 'admin');
      if (!auth) return json({ error: 'Unauthorized' }, 401);
      const { store, supabaseError } = await loadStore(env);
      const since = Number(url.searchParams.get('since') || '0');
      if (since > 0 && store.updatedAt <= since) {
        return json({ unchanged: true, updatedAt: store.updatedAt });
      }
      return json(sanitizeAdminStore(store, supabaseError));
    }

    // POST /api/admin/action (Admin-only server-authoritative actions)
    if (path === '/api/admin/action' && request.method === 'POST') {
      const auth = await verifyToken(request, env, 'admin');
      if (!auth) return json({ error: 'Unauthorized' }, 401);
      const body = await readJson(request);
      const action = String(body?.action || '');
      const { store } = await loadStore(env);
      let nextStore = store;

      if (action === 'getVisitUserToken') {
        const userId = String(body?.userId || '');
        const user = store.users.find((u) => u.userId === userId);
        if (!user) return json({ error: 'User not found.' }, 404);
        const token = await signToken({ role: 'user', userId: user.userId }, env);
        return json({
          token,
          user: sanitizeUser(user),
          chatMessages: store.chatMessages.filter((m) => m.userId === user.userId),
          plans: store.plans,
          banners: store.banners,
          depositMethods: store.depositMethods,
          settings: store.settings,
          updatedAt: store.updatedAt,
          ...buildPublicTickers(store),
        });
      }

      if (action === 'approveDeposit') {
        const requestId = String(body?.requestId || '');
        const req = store.depositRequests.find((r) => r.id === requestId);
        if (!req || req.status !== 'Pending') return json({ error: 'Deposit request not pending.' }, 400);
        const depositor = store.users.find((u) => u.userId === req.userId);
        const l1 = depositor?.referredBy ? store.users.find((u) => u.userId === depositor.referredBy) : undefined;
        const l2 = l1?.referredBy ? store.users.find((u) => u.userId === l1.referredBy) : undefined;
        const l3 = l2?.referredBy ? store.users.find((u) => u.userId === l2.referredBy) : undefined;
        const r1 = Number(((req.amount * store.settings.level1Rate) / 100).toFixed(2));
        const r2 = Number(((req.amount * store.settings.level2Rate) / 100).toFixed(2));
        const r3 = Number(((req.amount * store.settings.level3Rate) / 100).toFixed(2));
        const today = getTodayKey();
        nextStore = {
          ...store,
          depositRequests: store.depositRequests.map((r) => (r.id === requestId ? { ...r, status: 'Approved' } : r)),
          users: store.users.map((u) => {
            if (u.userId === req.userId) {
              return {
                ...u,
                hasApprovedDeposit: true,
                balance: Number((u.balance + req.amount).toFixed(2)),
                transactions: updateTransactionByRef(
                  u,
                  requestId,
                  { status: 'Approved', title: 'Recharge Approved by Admin' },
                  { type: 'deposit', title: 'Recharge Approved by Admin', amount: req.amount, method: req.method, status: 'Approved' }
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
                level1Deposit: Number((u.level1Deposit + req.amount).toFixed(2)),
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
                level2Deposit: Number((u.level2Deposit + req.amount).toFixed(2)),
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
                level3Deposit: Number((u.level3Deposit + req.amount).toFixed(2)),
                level3Earned: Number((u.level3Earned + r3).toFixed(2)),
                transactions: addTransaction(u, { type: 'commission', title: `Level 3 Commission (${store.settings.level3Rate}%)`, amount: r3, status: 'Completed' }),
              };
            }
            return u;
          }),
        };
      } else if (action === 'rejectDeposit') {
        const requestId = String(body?.requestId || '');
        const req = store.depositRequests.find((r) => r.id === requestId);
        if (!req || req.status !== 'Pending') return json({ error: 'Deposit request not pending.' }, 400);
        nextStore = {
          ...store,
          depositRequests: store.depositRequests.map((r) => (r.id === requestId ? { ...r, status: 'Rejected' } : r)),
          users: store.users.map((u) =>
            u.userId === req.userId
              ? {
                  ...u,
                  transactions: updateTransactionByRef(
                    u,
                    requestId,
                    { status: 'Rejected', title: 'Recharge Rejected by Admin' },
                    { type: 'deposit', title: 'Recharge Rejected by Admin', amount: req.amount, method: req.method, status: 'Rejected' }
                  ),
                }
              : u
          ),
        };
      } else if (action === 'approveWithdraw') {
        const requestId = String(body?.requestId || '');
        const req = store.withdrawRequests.find((r) => r.id === requestId);
        if (!req || req.status !== 'Pending') return json({ error: 'Withdrawal request not pending.' }, 400);
        nextStore = {
          ...store,
          withdrawRequests: store.withdrawRequests.map((r) => (r.id === requestId ? { ...r, status: 'Approved' } : r)),
          users: store.users.map((u) =>
            u.userId === req.userId
              ? {
                  ...u,
                  transactions: updateTransactionByRef(
                    u,
                    requestId,
                    { status: 'Approved', title: 'Withdrawal Approved by Admin' },
                    { type: 'withdraw', title: 'Withdrawal Approved by Admin', amount: -req.amount, method: req.method, status: 'Approved' }
                  ),
                }
              : u
          ),
        };
      } else if (action === 'rejectWithdraw') {
        const requestId = String(body?.requestId || '');
        const req = store.withdrawRequests.find((r) => r.id === requestId);
        if (!req || req.status !== 'Pending') return json({ error: 'Withdrawal request not pending.' }, 400);
        nextStore = {
          ...store,
          withdrawRequests: store.withdrawRequests.map((r) => (r.id === requestId ? { ...r, status: 'Rejected' } : r)),
          users: store.users.map((u) => {
            if (u.userId !== req.userId) return u;
            const updatedTxs = updateTransactionByRef(
              u,
              requestId,
              { status: 'Rejected', title: 'Withdrawal Rejected (Refunded)' },
              { type: 'withdraw', title: 'Withdrawal Rejected (Refunded)', amount: req.amount, method: req.method, status: 'Rejected' }
            );
            return {
              ...u,
              balance: Number((u.balance + req.amount).toFixed(2)),
              transactions: updatedTxs,
            };
          }),
        };
      } else if (action === 'adjustBalance') {
        const userId = String(body?.userId || '');
        const delta = Number(body?.delta);
        const note = String(body?.note || 'Admin Balance Adjustment').slice(0, 120);
        if (!Number.isFinite(delta) || delta === 0) return json({ error: 'Invalid amount.' }, 400);
        nextStore = {
          ...store,
          users: store.users.map((u) =>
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
        const userId = String(body?.userId || '');
        const text = String(body?.text || '').trim().slice(0, 1000);
        if (!userId || !text) return json({ error: 'Reply cannot be empty.' }, 400);
        const user = store.users.find((u) => u.userId === userId);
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
      } else if (action === 'saveDepositMethods' && Array.isArray(body?.depositMethods)) {
        const cleanMethods = sanitizeDepositMethods(body.depositMethods);
        if (cleanMethods.length === 0) return json({ error: 'Keep at least one valid deposit method.' }, 400);
        nextStore = { ...store, depositMethods: cleanMethods };
      } else if (action === 'savePlans' && Array.isArray(body?.plans)) {
        nextStore = { ...store, plans: body.plans.slice(0, 50) };
      } else if (action === 'saveBanners' && Array.isArray(body?.banners)) {
        const safeBanners = body.banners.filter((b) => isSafeBannerSrc(b?.src)).slice(0, 12);
        if (safeBanners.length === 0) return json({ error: 'Provide at least one valid banner image URL.' }, 400);
        nextStore = { ...store, banners: safeBanners };
      } else if (action === 'saveSettings' && body?.settings && typeof body.settings === 'object') {
        const s = body.settings;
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
        return json({ error: 'Unknown admin action.' }, 400);
      }

      const saved = await saveStore(env, nextStore);
      return json(sanitizeAdminStore(saved.store, saved.supabaseError));
    }

    return json({ error: 'Not found' }, 404);
  },
};
