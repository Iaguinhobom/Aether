import { ArrowLeft, Info } from 'lucide-react';
import { getNavigationItem, INTEGRATION_READINESS } from '../../lib/navigation';
import type { AccentPreference, NavModuleId } from '../../types/workspace';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { MODULE_ICONS } from '../ui/ModuleIcons';
import { SectionHeader, Surface } from '../ui/Surface';

interface ModuleFoundationViewProps {
  moduleId: Exclude<NavModuleId, 'dashboard' | 'settings'>;
  accent: AccentPreference;
  intelligenceDraft?: string;
  onClearIntelligenceDraft?: () => void;
  onNavigate: (module: NavModuleId) => void;
}

const MODULE_CAPABILITIES: Record<
  Exclude<NavModuleId, 'dashboard' | 'settings'>,
  readonly string[]
> = {
  intelligence: [
    'Server-side Gemini streaming responses',
    'Authorized project and memory context injection',
    'Persistent conversation history with markdown & code blocks',
    'File attachment analysis',
  ],
  projects: [
    'Normalized PostgreSQL project and task records',
    'Priorities, deadlines, and status filtering',
    'Confirmed project deletion and edit workflows',
    'Real-time project activity log',
  ],
  memory: [
    'Project-scoped saved notes and reference files',
    'Supabase Storage document uploads',
    'Searchable persistent knowledge retrieval',
    'Clear separation from ephemeral chat context',
  ],
  studio: [
    'Structured markdown authoring environment',
    'Debounced autosave and revision history',
    'Project-linked documents and export formats',
    'AI-assisted editing commands',
  ],
  flow: [
    'Visual node editor for triggers, conditions, and actions',
    'Graph validation prior to execution',
    'Backend-enforced authorization boundaries',
    'Audited execution history log',
  ],
  insights: [
    'Live task completion and project velocity charts',
    'Database-backed activity trends',
    'Zero fabricated statistics',
    'Usage summaries tied to workspace records',
  ],
};

export function ModuleFoundationView({
  moduleId,
  accent,
  intelligenceDraft,
  onClearIntelligenceDraft,
  onNavigate,
}: ModuleFoundationViewProps) {
  const item = getNavigationItem(moduleId);
  const Icon = MODULE_ICONS[moduleId];
  const capabilities = MODULE_CAPABILITIES[moduleId];

  const requiredIntegration =
    moduleId === 'intelligence'
      ? INTEGRATION_READINESS.find((i) => i.id === 'gemini')
      : INTEGRATION_READINESS.find((i) => i.id === 'insforge-auth');

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
      <Surface className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-[#161922] text-[#F4F5F8]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs text-[#6E7585]">
                <span>{item.label}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{item.stageLabel}</span>
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#F4F5F8]">
                AETHER {item.label}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#A1A7B5]">{item.description}</p>
            </div>
          </div>

          <Button variant="secondary" accent={accent} onClick={() => onNavigate('dashboard')}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dashboard</span>
          </Button>
        </div>
      </Surface>

      {moduleId === 'intelligence' && intelligenceDraft ? (
        <Surface>
          <SectionHeader
            title="Transferred Prompt Draft"
            meta="Prepared from Dashboard · Ready for Stage 4 Gemini connection"
            action={
              onClearIntelligenceDraft ? (
                <Button variant="ghost" onClick={onClearIntelligenceDraft}>
                  Clear Draft
                </Button>
              ) : null
            }
          />
          <div className="px-5 py-4">
            <p className="rounded-lg border border-white/[0.08] bg-[#0C0D12] px-4 py-3 text-sm text-[#F4F5F8]">
              {intelligenceDraft}
            </p>
            <p className="mt-2.5 text-xs text-[#6E7585]">
              Server-side Gemini execution is intentionally disabled until Stage 4 backend routes
              and Stage 2 authentication are configured.
            </p>
          </div>
        </Surface>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Surface className="lg:col-span-7">
          <SectionHeader
            title="Module Scope"
            meta="Planned implementation boundaries"
          />
          <ul className="divide-y divide-white/[0.06]">
            {capabilities.map((capability, idx) => (
              <li key={capability} className="flex items-center gap-3 px-5 py-3.5 text-xs">
                <span className="font-mono text-[#6E7585] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[#F4F5F8]">{capability}</span>
              </li>
            ))}
          </ul>
        </Surface>

        <Surface className="lg:col-span-5">
          <SectionHeader
            title="Service Readiness"
            meta="Honest Stage 1 dependency state"
          />
          <EmptyState
            icon={Info}
            title={`${requiredIntegration?.name ?? 'Backend Service'} not connected`}
            description={
              requiredIntegration?.summary ??
              'This module activates after database and server integration stages complete.'
            }
            meta={`Target milestone: ${item.stageLabel}`}
            actionLabel="View Integration Status"
            onAction={() => onNavigate('settings')}
            accent={accent}
          />
        </Surface>
      </div>
    </div>
  );
}
