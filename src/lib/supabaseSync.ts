import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PlatformStore } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const hasValidSupabaseConfig =
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY) &&
  !SUPABASE_URL!.includes('YOUR_PROJECT_ID') &&
  !SUPABASE_ANON_KEY!.includes('YOUR_SUPABASE_ANON_KEY');

export const isSupabaseConfigured = hasValidSupabaseConfig;

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!hasValidSupabaseConfig) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
  }
  return supabaseClient;
}

const TABLE_NAME = 'shiprocket_store';
const ROW_ID = 'main';

export async function fetchRemoteStore(): Promise<PlatformStore | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from(TABLE_NAME)
      .select('payload')
      .eq('id', ROW_ID)
      .maybeSingle();
    if (error || !data?.payload) return null;
    return data.payload as PlatformStore;
  } catch {
    return null;
  }
}

export async function pushRemoteStore(store: PlatformStore): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from(TABLE_NAME).upsert({
      id: ROW_ID,
      payload: store,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Ignore transient network errors; local sync keeps working
  }
}

export function subscribeRemoteStore(onUpdate: (store: PlatformStore) => void): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const channel = client
    .channel('shiprocket_store_realtime')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: `id=eq.${ROW_ID}`,
      },
      (payload) => {
        const nextPayload = (payload.new as { payload?: PlatformStore } | null)?.payload;
        if (nextPayload) {
          onUpdate(nextPayload);
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
