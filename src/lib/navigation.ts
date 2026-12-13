import type { IntegrationStatus, NavModuleId, NavigationItem } from '../types/workspace';

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    path: '/',
    description: 'Workspace overview, pending tasks, and direct entry to active modules.',
    primaryMobile: true,
    stageLabel: 'Stage 1 Foundation',
    primaryActionLabel: 'Open Intelligence',
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    shortLabel: 'AI',
    path: '/intelligence',
    description: 'Contextual AI reasoning workspace backed by authorized project data.',
    primaryMobile: true,
    stageLabel: 'Scheduled for Stage 4',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    path: '/projects',
    description: 'Structured initiatives, tasks, priorities, deadlines, and activity logs.',
    primaryMobile: true,
    stageLabel: 'Scheduled for Stage 3',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'memory',
    label: 'Memory',
    shortLabel: 'Memory',
    path: '/memory',
    description: 'Persistent project notes, uploaded references, and searchable context.',
    primaryMobile: false,
    stageLabel: 'Scheduled for Stage 5',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'studio',
    label: 'Studio',
    shortLabel: 'Studio',
    path: '/studio',
    description: 'Markdown authoring environment with autosave, history, and export.',
    primaryMobile: true,
    stageLabel: 'Scheduled for Stage 6',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'flow',
    label: 'Flow',
    shortLabel: 'Flow',
    path: '/flow',
    description: 'Visual workflow builder with triggers, conditions, and execution logs.',
    primaryMobile: false,
    stageLabel: 'Scheduled for Stage 7',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'insights',
    label: 'Insights',
    shortLabel: 'Insights',
    path: '/insights',
    description: 'Database-backed productivity metrics, task velocity, and activity trends.',
    primaryMobile: false,
    stageLabel: 'Scheduled for Stage 8',
    primaryActionLabel: 'Back to Dashboard',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    path: '/settings',
    description: 'Workspace preferences, display density, and integration readiness.',
    primaryMobile: false,
    stageLabel: 'Active Local Preferences',
    primaryActionLabel: 'Reset Preferences',
  },
] as const;

export const INTEGRATION_READINESS: readonly IntegrationStatus[] = [
  {
    id: 'insforge-auth',
    name: 'InsForge Authentication & Storage',
    stage: 'Stage 2',
    configured: false,
    summary: 'InsForge JWT authentication and private S3-compatible storage buckets.',
  },
  {
    id: 'insforge-postgres',
    name: 'InsForge PostgreSQL Schema & RLS',
    stage: 'Stage 2',
    configured: false,
    summary: 'Normalized PostgreSQL tables and Row Level Security policies on InsForge.',
  },
  {
    id: 'gemini',
    name: 'Gemini Server-Side API',
    stage: 'Stage 4',
    configured: false,
    summary: 'Backend streaming and contextual reasoning endpoints will connect in Stage 4.',
  },
] as const;

export function getNavigationItem(id: NavModuleId): NavigationItem {
  return NAVIGATION_ITEMS.find((item) => item.id === id) ?? NAVIGATION_ITEMS[0];
}

export function resolveModuleFromPath(pathname: string): NavModuleId {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';
  const match = NAVIGATION_ITEMS.find((item) => item.path === normalized);
  return match ? match.id : 'dashboard';
}

export function getMobilePrimaryItems(): NavigationItem[] {
  return NAVIGATION_ITEMS.filter((item) => item.primaryMobile);
}

export function getMobileOverflowItems(): NavigationItem[] {
  return NAVIGATION_ITEMS.filter((item) => !item.primaryMobile);
}

export function getTimeOfDayGreeting(hour: number, displayName: string): string {
  const normalizedHour = ((Math.floor(hour) % 24) + 24) % 24;
  const trimmedName = displayName.trim();
  let prefix = 'Good evening';
  if (normalizedHour >= 5 && normalizedHour < 12) {
    prefix = 'Good morning';
  } else if (normalizedHour >= 12 && normalizedHour < 18) {
    prefix = 'Good afternoon';
  }
  return trimmedName ? `${prefix}, ${trimmedName}` : prefix;
}

export function getInitials(displayName: string): string {
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'AE';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
