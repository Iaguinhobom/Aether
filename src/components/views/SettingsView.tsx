import { useEffect, useState, type FormEvent } from 'react';
import type { InsForgeClient } from '@insforge/sdk';
import { Check, Download, RotateCcw } from 'lucide-react';
import type { RuntimeBackendConfig } from '../../lib/insforge';
import { INTEGRATION_READINESS } from '../../lib/navigation';
import { DEFAULT_PREFERENCES } from '../../lib/preferences';
import type {
  AccentPreference,
  AuthUserSummary,
  WorkspaceDensity,
  WorkspacePreferences,
} from '../../types/workspace';
import { AuthPanel } from '../auth/AuthPanel';
import { Button } from '../ui/Button';
import { SectionHeader, Surface } from '../ui/Surface';

interface SettingsViewProps {
  preferences: WorkspacePreferences;
  insforge: InsForgeClient | null;
  runtimeConfig: RuntimeBackendConfig;
  currentUser: AuthUserSummary | null;
  onUpdatePreferences: (next: WorkspacePreferences) => void;
  onAuthenticated: (user: AuthUserSummary) => void;
  onSignedOut: () => void;
}

export function SettingsView({
  preferences,
  insforge,
  runtimeConfig,
  currentUser,
  onUpdatePreferences,
  onAuthenticated,
  onSignedOut,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(preferences.displayName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [downloadingArchive, setDownloadingArchive] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(preferences.displayName);
  }, [preferences.displayName]);

  const handleDownloadArchive = async () => {
    setDownloadingArchive(true);
    setArchiveError(null);
    try {
      const response = await fetch('/aether-stage1.zip');
      if (!response.ok) {
        throw new Error(`Archive unavailable (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'aether-stage1.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setArchiveError('Unable to download archive from this frame. Use the toolbar Download button.');
    } finally {
      setDownloadingArchive(false);
    }
  };

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Display name cannot be empty.');
      setSaveFeedback(null);
      return;
    }
    setNameError(null);
    onUpdatePreferences({
      ...preferences,
      displayName: trimmed.slice(0, 48),
    });
    setSaveFeedback('Workspace preferences saved locally.');
  };

  const handleReset = () => {
    setNameInput(DEFAULT_PREFERENCES.displayName);
    setNameError(null);
    onUpdatePreferences({ ...DEFAULT_PREFERENCES });
    setSaveFeedback('Preferences restored to defaults.');
  };

  const updateField = <K extends keyof WorkspacePreferences>(
    key: K,
    value: WorkspacePreferences[K],
  ) => {
    setSaveFeedback(null);
    onUpdatePreferences({
      ...preferences,
      [key]: value,
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
      <AuthPanel
        insforge={insforge}
        runtimeConfig={runtimeConfig}
        currentUser={currentUser}
        accent={preferences.accent}
        onAuthenticated={onAuthenticated}
        onSignedOut={onSignedOut}
      />

      <Surface>
        <SectionHeader
          title="Workspace Preferences"
          meta="Stored locally in your browser · Account authentication connects in Stage 2"
          action={
            <Button variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </Button>
          }
        />

        <form onSubmit={handleSaveProfile} noValidate className="space-y-6 p-5 md:p-6">
          {/* Display Name */}
          <div className="grid grid-cols-1 gap-3 border-b border-white/[0.06] pb-6 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <label
                htmlFor="settings-display-name"
                className="block text-xs font-medium text-[#F4F5F8]"
              >
                Workspace Display Name
              </label>
              <p className="mt-1 text-xs text-[#6E7585]">
                Personalizes the Dashboard greeting and sidebar workspace badge.
              </p>
            </div>
            <div className="md:col-span-7">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="settings-display-name"
                  type="text"
                  maxLength={48}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError(null);
                    if (saveFeedback) setSaveFeedback(null);
                  }}
                  className="min-h-[40px] flex-1 rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 text-xs text-[#F4F5F8] focus:border-[#8B5CF6]/70 focus:outline-none"
                />
                <Button type="submit" variant="primary" accent={preferences.accent}>
                  Save Name
                </Button>
              </div>
              {nameError ? (
                <p role="alert" className="mt-1.5 text-xs text-[#F87171]">
                  {nameError}
                </p>
              ) : null}
            </div>
          </div>

          {/* Accent Selection */}
          <div className="grid grid-cols-1 gap-3 border-b border-white/[0.06] pb-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <p className="text-xs font-medium text-[#F4F5F8]">Primary Accent</p>
              <p className="mt-1 text-xs text-[#6E7585]">
                Controls primary action buttons and active navigation markers.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-7">
              {(
                [
                  { id: 'violet', label: 'Obsidian Violet', swatch: 'bg-[#7C3AED]' },
                  { id: 'electric-blue', label: 'Electric Blue', swatch: 'bg-[#2563EB]' },
                ] as ReadonlyArray<{ id: AccentPreference; label: string; swatch: string }>
              ).map((option) => {
                const selected = preferences.accent === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => updateField('accent', option.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'border-white/[0.24] bg-[#161922] text-[#F4F5F8]'
                        : 'border-white/[0.08] bg-[#0C0D12] text-[#A1A7B5] hover:text-[#F4F5F8]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-sm ${option.swatch}`} aria-hidden="true" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interface Density */}
          <div className="grid grid-cols-1 gap-3 border-b border-white/[0.06] pb-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <p className="text-xs font-medium text-[#F4F5F8]">Interface Density</p>
              <p className="mt-1 text-xs text-[#6E7585]">
                Adjusts vertical spacing across Dashboard grids and containers.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-7">
              {(['comfortable', 'compact'] as readonly WorkspaceDensity[]).map((mode) => {
                const selected = preferences.density === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateField('density', mode)}
                    aria-pressed={selected}
                    className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'border-white/[0.24] bg-[#161922] text-[#F4F5F8]'
                        : 'border-white/[0.08] bg-[#0C0D12] text-[#A1A7B5] hover:text-[#F4F5F8]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Default + Reduced Motion */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <p className="text-xs font-medium text-[#F4F5F8]">Desktop Sidebar State</p>
              <p className="mt-1 text-xs text-[#6E7585]">
                Toggles whether the desktop rail opens expanded or collapsed.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-7">
              <button
                type="button"
                onClick={() => updateField('sidebarCollapsed', !preferences.sidebarCollapsed)}
                aria-pressed={preferences.sidebarCollapsed}
                className="min-h-[40px] rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:bg-[#161922] cursor-pointer"
              >
                {preferences.sidebarCollapsed ? 'Sidebar: Collapsed' : 'Sidebar: Expanded'}
              </button>
              <button
                type="button"
                onClick={() => updateField('reducedMotion', !preferences.reducedMotion)}
                aria-pressed={preferences.reducedMotion}
                className="min-h-[40px] rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:bg-[#161922] cursor-pointer"
              >
                {preferences.reducedMotion ? 'Motion: Reduced' : 'Motion: Standard'}
              </button>
            </div>
          </div>

          {saveFeedback ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/10 px-3.5 py-2.5 text-xs text-[#86EFAC]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{saveFeedback}</span>
            </div>
          ) : null}
        </form>
      </Surface>

      {/* Honest Backend Readiness Matrix */}
      <Surface>
        <SectionHeader
          title="Backend & External Services"
          meta="Verified runtime status · Unconfigured services are never simulated"
        />
        <div className="divide-y divide-white/[0.06]">
          {INTEGRATION_READINESS.map((service) => {
            const isConfigured =
              service.id === 'gemini'
                ? runtimeConfig.geminiConfigured
                : runtimeConfig.insforgeConfigured;

            return (
              <div
                key={service.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#F4F5F8]">{service.name}</p>
                  <p className="mt-0.5 text-xs text-[#6E7585]">{service.summary}</p>
                </div>
                <div className="shrink-0 text-xs text-[#A1A7B5]">
                  <span>{service.stage}</span>
                  <span className="mx-2 text-[#6E7585]" aria-hidden="true">
                    ·
                  </span>
                  {isConfigured ? (
                    <span className="text-[#86EFAC]">Configured</span>
                  ) : (
                    <span className="text-[#D97706]">Awaiting Secrets</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Surface>

      {/* Project Source Export */}
      <Surface>
        <SectionHeader
          title="Project Source Archive"
          meta="Stage 1 TypeScript & React codebase · Excludes dependencies and local secrets"
          action={
            <Button
              variant="secondary"
              accent={preferences.accent}
              disabled={downloadingArchive}
              onClick={handleDownloadArchive}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{downloadingArchive ? 'Preparing...' : 'Download .zip'}</span>
            </Button>
          }
        />
        <div className="px-5 py-4">
          <p className="text-xs leading-relaxed text-[#A1A7B5]">
            Downloads a clean archive of the workspace source files ready for Git initialization or
            local development with <code className="font-mono text-[#F4F5F8]">npm install</code>.
          </p>
          {archiveError ? (
            <p role="alert" className="mt-2 text-xs text-[#F87171]">
              {archiveError}
            </p>
          ) : null}
        </div>
      </Surface>
    </div>
  );
}
