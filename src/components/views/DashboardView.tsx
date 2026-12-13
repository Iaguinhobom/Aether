import { useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  CheckSquare,
  Database,
  FileText,
  FolderKanban,
  GitBranch,
  SlidersHorizontal,
} from 'lucide-react';
import { getTimeOfDayGreeting } from '../../lib/navigation';
import type { AccentPreference, NavModuleId, WorkspaceDensity } from '../../types/workspace';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { SectionHeader, Surface } from '../ui/Surface';

interface DashboardViewProps {
  displayName: string;
  density: WorkspaceDensity;
  accent: AccentPreference;
  onNavigate: (module: NavModuleId) => void;
  onLaunchIntelligence: (promptDraft: string) => void;
}

const KPI_BASELINE = [
  { label: 'Active projects', value: '0', detail: 'Awaiting Stage 3 workspace storage' },
  { label: 'Pending tasks', value: '0', detail: 'No tasks scheduled' },
  { label: 'Knowledge entries', value: '0', detail: 'Memory index uninitialized' },
  { label: 'Workflow runs', value: '0', detail: 'Flow engine idle' },
] as const;

const QUICK_ACTIONS: ReadonlyArray<{
  id: NavModuleId;
  label: string;
  caption: string;
  icon: typeof FolderKanban;
}> = [
  {
    id: 'intelligence',
    label: 'AI Intelligence',
    caption: 'Prepare contextual prompt',
    icon: Bot,
  },
  {
    id: 'projects',
    label: 'Projects',
    caption: 'Open initiative workspace',
    icon: FolderKanban,
  },
  {
    id: 'studio',
    label: 'Document Studio',
    caption: 'Open markdown workspace',
    icon: FileText,
  },
  {
    id: 'memory',
    label: 'Memory Vault',
    caption: 'Inspect knowledge context',
    icon: Database,
  },
  {
    id: 'flow',
    label: 'Workflow Editor',
    caption: 'Review node automation',
    icon: GitBranch,
  },
  {
    id: 'settings',
    label: 'Preferences',
    caption: 'Configure local workspace',
    icon: SlidersHorizontal,
  },
];

export function DashboardView({
  displayName,
  density,
  accent,
  onNavigate,
  onLaunchIntelligence,
}: DashboardViewProps) {
  const [promptDraft, setPromptDraft] = useState('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [productivityWindow, setProductivityWindow] = useState<'7d' | '30d'>('7d');

  const greeting = getTimeOfDayGreeting(new Date().getHours(), displayName);
  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const sectionGap = density === 'compact' ? 'gap-4' : 'gap-6';
  const accentRing =
    accent === 'electric-blue'
      ? 'focus-within:border-[#3B82F6]/60'
      : 'focus-within:border-[#8B5CF6]/60';

  const handleIntelligenceSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = promptDraft.trim();
    if (!trimmed) {
      setPromptError('Enter a prompt or question to open in Intelligence.');
      return;
    }
    setPromptError(null);
    onLaunchIntelligence(trimmed);
  };

  return (
    <div className={`mx-auto flex w-full max-w-[1280px] flex-col ${sectionGap}`}>
      {/* Hero / Personalized Welcome + Access to AI Intelligence */}
      <Surface className="relative overflow-hidden p-5 md:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7C3AED]/60 to-[#3B82F6]/50"
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-7">
            <p className="text-xs text-[#6E7585]">
              <span>{todayFormatted}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>Stage 1 Workspace Foundation</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F4F5F8] text-balance md:text-[28px]">
              {greeting}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A1A7B5]">
              AETHER unifies structured projects, persistent memory, markdown authoring, and
              controlled workflows. Database persistence and AI streaming connect in upcoming stages.
            </p>
          </div>

          {/* Direct access to AI Intelligence */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleIntelligenceSubmit}
              noValidate
              className="space-y-2"
            >
              <label
                htmlFor="dashboard-intelligence-input"
                className="block text-xs font-medium text-[#A1A7B5]"
              >
                Access AI Intelligence
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="dashboard-intelligence-input"
                  type="text"
                  value={promptDraft}
                  onChange={(e) => {
                    setPromptDraft(e.target.value);
                    if (promptError) setPromptError(null);
                  }}
                  placeholder="Draft a workspace prompt for Intelligence..."
                  className={`min-h-[40px] flex-1 rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 text-xs text-[#F4F5F8] placeholder:text-[#6E7585] focus:outline-none ${accentRing}`}
                />
                <Button type="submit" variant="primary" accent={accent}>
                  <span>Continue</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              {promptError ? (
                <p role="alert" className="text-xs text-[#F87171]">
                  {promptError}
                </p>
              ) : (
                <p className="text-[11px] text-[#6E7585]">
                  Transfers your draft directly to the Intelligence workspace.
                </p>
              )}
            </form>
          </div>
        </div>
      </Surface>

      {/* Honest 0-baseline metrics strip (never fabricated) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {KPI_BASELINE.map((metric) => (
          <Surface key={metric.label} className="px-4 py-4">
            <p className="text-xs text-[#A1A7B5]">{metric.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#F4F5F8] tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1 text-[11px] text-[#6E7585]">{metric.detail}</p>
          </Surface>
        ))}
      </div>

      {/* Quick Actions */}
      <Surface className="overflow-hidden">
        <SectionHeader
          title="Quick Actions"
          meta="Direct navigation across active AETHER modules"
        />
        <div className="grid grid-cols-1 gap-px bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onNavigate(action.id)}
                className="group flex min-h-[64px] items-center justify-between gap-3 bg-[#111318] px-5 py-3.5 text-left transition-colors hover:bg-[#161922] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#8B5CF6] cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0C0D12] text-[#A1A7B5] transition-colors group-hover:text-[#F4F5F8]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#F4F5F8]">{action.label}</p>
                    <p className="truncate text-[11px] text-[#6E7585]">{action.caption}</p>
                  </div>
                </div>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[#6E7585] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F4F5F8]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </Surface>

      {/* Main 2-column grid: Project Overview + Pending Tasks */}
      <div className={`grid grid-cols-1 ${sectionGap} lg:grid-cols-12`}>
        <Surface className="lg:col-span-7">
          <SectionHeader
            title="Project Overview"
            meta="0 active projects · PostgreSQL persistence begins in Stage 2"
            action={
              <Button variant="ghost" onClick={() => onNavigate('projects')}>
                View Projects
              </Button>
            }
          />
          <EmptyState
            icon={FolderKanban}
            title="No projects stored yet"
            description="Your active projects, status breakdowns, and delivery timelines will appear here once Supabase persistence (Stage 2) and the Projects module (Stage 3) are enabled."
            meta="Zero fabricated records displayed"
            actionLabel="Inspect Projects Module"
            onAction={() => onNavigate('projects')}
            accent={accent}
          />
        </Surface>

        <Surface className="lg:col-span-5">
          <SectionHeader
            title="Pending Tasks"
            meta="0 tasks due · Priority queue"
            action={
              <Button variant="ghost" onClick={() => onNavigate('projects')}>
                Open Queue
              </Button>
            }
          />
          <EmptyState
            icon={CheckSquare}
            title="No pending tasks"
            description="Task priorities, deadlines, and ownership assignments will populate from the database in Stage 3."
            actionLabel="Open Projects"
            onAction={() => onNavigate('projects')}
            accent={accent}
          />
        </Surface>
      </div>

      {/* Secondary 2-column grid: Productivity Overview + Recent Activity */}
      <div className={`grid grid-cols-1 ${sectionGap} lg:grid-cols-12`}>
        <Surface className="lg:col-span-7">
          <SectionHeader
            title="Productivity Overview"
            meta={
              productivityWindow === '7d'
                ? '0 completed actions in the last 7 days'
                : '0 completed actions in the last 30 days'
            }
            action={
              <div
                role="group"
                aria-label="Productivity timeframe"
                className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0C0D12] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setProductivityWindow('7d')}
                  aria-pressed={productivityWindow === '7d'}
                  className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    productivityWindow === '7d'
                      ? 'bg-[#161922] text-[#F4F5F8]'
                      : 'text-[#6E7585] hover:text-[#A1A7B5]'
                  }`}
                >
                  7 days
                </button>
                <button
                  type="button"
                  onClick={() => setProductivityWindow('30d')}
                  aria-pressed={productivityWindow === '30d'}
                  className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    productivityWindow === '30d'
                      ? 'bg-[#161922] text-[#F4F5F8]'
                      : 'text-[#6E7585] hover:text-[#A1A7B5]'
                  }`}
                >
                  30 days
                </button>
              </div>
            }
          />
          <div className="px-5 py-5">
            {/* Clean empty axis baseline (no fabricated bars) */}
            <div className="rounded-lg border border-dashed border-white/[0.08] bg-[#0C0D12] px-4 py-6">
              <div className="flex items-end justify-between gap-2 border-b border-white/[0.08] pb-3">
                {(productivityWindow === '7d'
                  ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
                  : ['W1', 'W2', 'W3', 'W4']
                ).map((slot) => (
                  <div key={slot} className="flex flex-1 flex-col items-center gap-2">
                    <div className="h-14 w-full max-w-[32px] rounded-t bg-white/[0.03]" />
                    <span className="font-mono text-[11px] text-[#6E7585] tabular-nums">
                      {slot}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#A1A7B5]">
                Analytics charts render strictly from verified database events. No simulated
                metrics are shown prior to Stage 2 & Stage 8.
              </p>
            </div>
          </div>
        </Surface>

        <Surface className="lg:col-span-5">
          <SectionHeader
            title="Recent Activity"
            meta="Database audit stream"
            action={
              <Button variant="ghost" onClick={() => onNavigate('insights')}>
                Insights
              </Button>
            }
          />
          <EmptyState
            icon={Activity}
            title="No activity recorded"
            description="Project updates, document revisions, and workflow executions will appear chronologically once backend persistence is connected."
            actionLabel="Review Integration Status"
            onAction={() => onNavigate('settings')}
            accent={accent}
          />
        </Surface>
      </div>
    </div>
  );
}
