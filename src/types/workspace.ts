export type NavModuleId =
  | 'dashboard'
  | 'intelligence'
  | 'projects'
  | 'memory'
  | 'studio'
  | 'flow'
  | 'insights'
  | 'settings';

export type WorkspaceDensity = 'comfortable' | 'compact';

export type AccentPreference = 'violet' | 'electric-blue';

export interface WorkspacePreferences {
  displayName: string;
  sidebarCollapsed: boolean;
  density: WorkspaceDensity;
  accent: AccentPreference;
  reducedMotion: boolean;
}

export interface NavigationItem {
  id: NavModuleId;
  label: string;
  shortLabel: string;
  path: string;
  description: string;
  primaryMobile: boolean;
  stageLabel: string;
  primaryActionLabel: string;
}

export interface IntegrationStatus {
  id: 'insforge-auth' | 'insforge-postgres' | 'gemini';
  name: string;
  stage: string;
  configured: boolean;
  summary: string;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  role: 'member' | 'admin';
}

