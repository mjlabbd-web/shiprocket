import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminSettings,
  BannerSlide,
  ChatMessage,
  DepositMethodConfig,
  DepositRequest,
  InvestmentPlan,
  UserState,
  WithdrawRequest,
} from '../types';

export interface RuntimeConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  hasServiceRole: boolean;
  supabaseConnected: boolean;
  supabaseError: string | null;
  adminConfigured: boolean;
  adminEnvOverride: boolean;
  mode: 'server' | 'worker';
}

export interface UserSyncResponse {
  unchanged?: boolean;
  user?: UserState;
  updatedAt: number;
  plans?: InvestmentPlan[];
  banners?: BannerSlide[];
  depositMethods?: DepositMethodConfig[];
  settings?: AdminSettings;
  chatMessages?: ChatMessage[];
  depositRequests?: DepositRequest[];
  withdrawRequests?: WithdrawRequest[];
  supabaseError?: string | null;
}

export interface AdminStoreResponse {
  unchanged?: boolean;
  activeUserId?: string;
  updatedAt: number;
  users?: UserState[];
  depositRequests?: DepositRequest[];
  withdrawRequests?: WithdrawRequest[];
  depositMethods?: DepositMethodConfig[];
  plans?: InvestmentPlan[];
  banners?: BannerSlide[];
  chatMessages?: ChatMessage[];
  settings?: AdminSettings;
  supabaseError?: string | null;
}

export interface AdminStatusResponse {
  configured: boolean;
  envOverride: boolean;
  authenticated: boolean;
  supabaseConnected: boolean;
  supabaseError: string | null;
}

const TABLE_NAME = 'shiprocket_store';
const ROW_ID = 'main';

let cachedConfig: RuntimeConfig | null = null;
let supabaseClient: SupabaseClient | null = null;
let currentClientKey = '';

const FALLBACK_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
const FALLBACK_ANON = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

export async function apiFetchConfig(): Promise<RuntimeConfig> {
  try {
    const res = await fetch('/api/config', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as RuntimeConfig;
      cachedConfig = data;
      return data;
    }
  } catch {
    // Fallback to build-time env if running static without backend
  }
  const hasBuildKeys =
    Boolean(FALLBACK_URL && FALLBACK_ANON) &&
    !FALLBACK_URL.includes('YOUR_PROJECT_ID') &&
    !FALLBACK_ANON.includes('YOUR_SUPABASE_ANON_KEY');
  const fallback: RuntimeConfig = {
    supabaseUrl: hasBuildKeys ? FALLBACK_URL : '',
    supabaseAnonKey: hasBuildKeys ? FALLBACK_ANON : '',
    hasServiceRole: false,
    supabaseConnected: hasBuildKeys,
    supabaseError: null,
    adminConfigured: false,
    adminEnvOverride: false,
    mode: 'server',
  };
  cachedConfig = fallback;
  return fallback;
}

export function getCachedConfig(): RuntimeConfig | null {
  return cachedConfig;
}

export function getSupabaseClientFromConfig(cfg: RuntimeConfig | null): SupabaseClient | null {
  const url = cfg?.supabaseUrl || '';
  const anon = cfg?.supabaseAnonKey || '';
  if (!url || !anon || url.includes('YOUR_PROJECT_ID') || anon.includes('YOUR_SUPABASE_ANON_KEY')) {
    return null;
  }
  const key = `${url}::${anon}`;
  if (!supabaseClient || currentClientKey !== key) {
    supabaseClient = createClient(url, anon);
    currentClientKey = key;
  }
  return supabaseClient;
}

export function subscribeRealtimePing(
  cfg: RuntimeConfig | null,
  onPing: () => void
): () => void {
  const client = getSupabaseClientFromConfig(cfg);
  if (!client) return () => {};

  const channel = client
    .channel(`shiprocket_realtime_${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: `id=eq.${ROW_ID}`,
      },
      () => {
        onPing();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

async function apiJson<T>(
  url: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  const res = await fetch(url, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string> | undefined) },
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export function apiRegister(phone: string, password: string, inviteCode?: string) {
  return apiJson<UserSyncResponse & { token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ phone, password, inviteCode }),
  });
}

export function apiLogin(phone: string, password: string) {
  return apiJson<UserSyncResponse & { token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
}

export function apiUserSync(token: string, since?: number) {
  const q = since ? `?since=${encodeURIComponent(String(since))}` : '';
  return apiJson<UserSyncResponse>(`/api/user/sync${q}`, {
    method: 'GET',
    token,
  });
}

export function apiUserAction(token: string, action: string, payload: Record<string, unknown> = {}) {
  return apiJson<UserSyncResponse>('/api/user/action', {
    method: 'POST',
    token,
    body: JSON.stringify({ action, ...payload }),
  });
}

export function apiAdminStatus(token?: string | null) {
  return apiJson<AdminStatusResponse>('/api/admin/status', {
    method: 'GET',
    token,
  });
}

export function apiAdminSetup(password: string) {
  return apiJson<{ token: string; authenticated: boolean }>('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function apiAdminLogin(password: string) {
  return apiJson<{ token: string; authenticated: boolean }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function apiAdminLogout() {
  return apiJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST' });
}

export function apiFetchAdminStore(token: string, since?: number) {
  const q = since ? `?since=${encodeURIComponent(String(since))}` : '';
  return apiJson<AdminStoreResponse>(`/api/store${q}`, {
    method: 'GET',
    token,
  });
}

export function apiAdminAction(token: string, action: string, payload: Record<string, unknown> = {}) {
  return apiJson<AdminStoreResponse>('/api/admin/action', {
    method: 'POST',
    token,
    body: JSON.stringify({ action, ...payload }),
  });
}

export function apiAdminVisitUser(token: string, userId: string) {
  return apiJson<UserSyncResponse & { token: string }>('/api/admin/action', {
    method: 'POST',
    token,
    body: JSON.stringify({ action: 'getVisitUserToken', userId }),
  });
}
