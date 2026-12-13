import {
  Activity,
  Bot,
  Database,
  FileText,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import type { NavModuleId } from '../../types/workspace';

export const MODULE_ICONS: Record<NavModuleId, LucideIcon> = {
  dashboard: LayoutDashboard,
  intelligence: Bot,
  projects: FolderKanban,
  memory: Database,
  studio: FileText,
  flow: GitBranch,
  insights: Activity,
  settings: Settings,
};
