import type { AccentPreference, WorkspaceDensity, WorkspacePreferences } from '../types/workspace';

export const PREFERENCES_STORAGE_KEY = 'aether.workspace.preferences.v1';

export const DEFAULT_PREFERENCES: WorkspacePreferences = {
  displayName: 'Workspace Owner',
  sidebarCollapsed: false,
  density: 'comfortable',
  accent: 'violet',
  reducedMotion: false,
};

const VALID_DENSITIES: ReadonlySet<WorkspaceDensity> = new Set(['comfortable', 'compact']);
const VALID_ACCENTS: ReadonlySet<AccentPreference> = new Set(['violet', 'electric-blue']);

export function sanitizePreferences(input: unknown): WorkspacePreferences {
  if (!input || typeof input !== 'object') {
    return { ...DEFAULT_PREFERENCES };
  }

  const candidate = input as Record<string, unknown>;
  const rawName = typeof candidate.displayName === 'string' ? candidate.displayName.trim() : '';
  const displayName = rawName.slice(0, 48) || DEFAULT_PREFERENCES.displayName;
  const sidebarCollapsed =
    typeof candidate.sidebarCollapsed === 'boolean'
      ? candidate.sidebarCollapsed
      : DEFAULT_PREFERENCES.sidebarCollapsed;
  const density = VALID_DENSITIES.has(candidate.density as WorkspaceDensity)
    ? (candidate.density as WorkspaceDensity)
    : DEFAULT_PREFERENCES.density;
  const accent = VALID_ACCENTS.has(candidate.accent as AccentPreference)
    ? (candidate.accent as AccentPreference)
    : DEFAULT_PREFERENCES.accent;
  const reducedMotion =
    typeof candidate.reducedMotion === 'boolean'
      ? candidate.reducedMotion
      : DEFAULT_PREFERENCES.reducedMotion;

  return {
    displayName,
    sidebarCollapsed,
    density,
    accent,
    reducedMotion,
  };
}

export function loadPreferences(storage?: Pick<Storage, 'getItem'> | null): WorkspacePreferences {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) {
      return { ...DEFAULT_PREFERENCES };
    }
    const raw = target.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PREFERENCES };
    }
    return sanitizePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(
  prefs: WorkspacePreferences,
  storage?: Pick<Storage, 'setItem'> | null,
): boolean {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) {
      return false;
    }
    target.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(sanitizePreferences(prefs)));
    return true;
  } catch {
    return false;
  }
}
