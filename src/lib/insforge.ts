import { createClient, type InsForgeClient } from '@insforge/sdk';
import type { AuthUserSummary } from '../types/workspace';

export interface RuntimeBackendConfig {
  insforgeUrl: string | null;
  insforgeAnonKey: string | null;
  insforgeConfigured: boolean;
  insforgeAdminConfigured: boolean;
  geminiConfigured: boolean;
}

export const EMPTY_RUNTIME_CONFIG: RuntimeBackendConfig = {
  insforgeUrl: null,
  insforgeAnonKey: null,
  insforgeConfigured: false,
  insforgeAdminConfigured: false,
  geminiConfigured: false,
};

export function readBuildTimeInsForgeConfig(): {
  baseUrl: string | null;
  anonKey: string | null;
} {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const baseUrl = env.VITE_INSFORGE_URL?.trim() || null;
  const anonKey = env.VITE_INSFORGE_ANON_KEY?.trim() || null;
  return { baseUrl, anonKey };
}

export function createBrowserInsForgeClient(
  baseUrl: string | null,
  anonKey: string | null,
): InsForgeClient | null {
  if (!baseUrl || !anonKey) {
    return null;
  }
  return createClient({
    baseUrl,
    anonKey,
  });
}

export function normalizeInsForgeError(err: unknown, fallback = 'Authentication request failed.'): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
    const msg = (err as { message: string }).message.trim();
    return msg || fallback;
  }
  return fallback;
}

export async function ensureUserProfile(
  client: InsForgeClient,
  user: { id: string; email: string; name?: string },
): Promise<AuthUserSummary> {
  const fallbackName = user.name?.trim() || user.email.split('@')[0] || 'Workspace Owner';

  const { data: existing } = await client.database
    .from('profiles')
    .select('id, display_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) {
    return {
      id: user.id,
      email: user.email,
      name: typeof existing.display_name === 'string' && existing.display_name.trim()
        ? existing.display_name
        : fallbackName,
      emailVerified: true,
      role: existing.role === 'admin' ? 'admin' : 'member',
    };
  }

  const { data: inserted } = await client.database
    .from('profiles')
    .insert({
      id: user.id,
      display_name: fallbackName,
      role: 'member',
    })
    .select('id, display_name, role')
    .maybeSingle();

  return {
    id: user.id,
    email: user.email,
    name:
      inserted && typeof inserted.display_name === 'string' && inserted.display_name.trim()
        ? inserted.display_name
        : fallbackName,
    emailVerified: true,
    role: inserted?.role === 'admin' ? 'admin' : 'member',
  };
}
