import { useEffect, useMemo, useState } from 'react';
import { MobileNav } from './components/layout/MobileNav';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardView } from './components/views/DashboardView';
import { ModuleFoundationView } from './components/views/ModuleFoundationView';
import { SettingsView } from './components/views/SettingsView';
import {
  createBrowserInsForgeClient,
  EMPTY_RUNTIME_CONFIG,
  ensureUserProfile,
  readBuildTimeInsForgeConfig,
  type RuntimeBackendConfig,
} from './lib/insforge';
import { getNavigationItem, resolveModuleFromPath } from './lib/navigation';
import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from './lib/preferences';
import type { AuthUserSummary, NavModuleId, WorkspacePreferences } from './types/workspace';

export default function App() {
  const [activeModule, setActiveModule] = useState<NavModuleId>(() =>
    typeof window !== 'undefined' ? resolveModuleFromPath(window.location.pathname) : 'dashboard',
  );
  const [preferences, setPreferences] = useState<WorkspacePreferences>(() => loadPreferences());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [intelligenceDraft, setIntelligenceDraft] = useState('');
  const [runtimeConfig, setRuntimeConfig] = useState<RuntimeBackendConfig>(() => {
    const buildConfig = readBuildTimeInsForgeConfig();
    return {
      ...EMPTY_RUNTIME_CONFIG,
      insforgeUrl: buildConfig.baseUrl,
      insforgeAnonKey: buildConfig.anonKey,
      insforgeConfigured: Boolean(buildConfig.baseUrl && buildConfig.anonKey),
    };
  });
  const [currentUser, setCurrentUser] = useState<AuthUserSummary | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<RuntimeBackendConfig> | null) => {
        if (!active || !data) return;
        setRuntimeConfig((prev) => {
          const insforgeUrl = data.insforgeUrl ?? prev.insforgeUrl;
          const insforgeAnonKey = data.insforgeAnonKey ?? prev.insforgeAnonKey;
          return {
            insforgeUrl,
            insforgeAnonKey,
            insforgeConfigured: Boolean(insforgeUrl && insforgeAnonKey),
            insforgeAdminConfigured: Boolean(data.insforgeAdminConfigured),
            geminiConfigured: Boolean(data.geminiConfigured),
          };
        });
      })
      .catch(() => {
        // Static preview fallback when /api/config is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const insforgeClient = useMemo(
    () => createBrowserInsForgeClient(runtimeConfig.insforgeUrl, runtimeConfig.insforgeAnonKey),
    [runtimeConfig.insforgeUrl, runtimeConfig.insforgeAnonKey],
  );

  useEffect(() => {
    if (!insforgeClient) {
      setCurrentUser(null);
      return;
    }

    let active = true;

    insforgeClient.auth
      .getCurrentUser()
      .then(async ({ data }) => {
        if (!active || !data?.user) return;
        const summary = await ensureUserProfile(insforgeClient, {
          id: data.user.id,
          email: data.user.email,
          name:
            typeof data.user.profile?.name === 'string' ? data.user.profile.name : undefined,
        });
        if (active) {
          setCurrentUser(summary);
        }
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      });

    const unsubscribe = insforgeClient.auth.onAuthStateChange((event) => {
      if (event === 'signedOut') {
        setCurrentUser(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [insforgeClient]);

  const navigateToModule = (moduleId: NavModuleId) => {
    setActiveModule(moduleId);
    setMobileMenuOpen(false);
    const targetPath = getNavigationItem(moduleId).path;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ moduleId }, '', targetPath);
    }
  };

  const updatePreferences = (next: WorkspacePreferences) => {
    setPreferences(next);
    savePreferences(next);
  };

  const toggleSidebarCollapsed = () => {
    updatePreferences({
      ...preferences,
      sidebarCollapsed: !preferences.sidebarCollapsed,
    });
  };

  const handleTopBarAction = () => {
    if (activeModule === 'dashboard') {
      navigateToModule('intelligence');
      return;
    }
    if (activeModule === 'settings') {
      updatePreferences({ ...DEFAULT_PREFERENCES });
      return;
    }
    navigateToModule('dashboard');
  };

  const handleLaunchIntelligence = (promptDraft: string) => {
    setIntelligenceDraft(promptDraft);
    navigateToModule('intelligence');
  };

  const activeDisplayName = currentUser?.name || preferences.displayName;

  return (
    <div
      className={`flex min-h-screen bg-[#09090D] text-[#F4F5F8] ${
        preferences.reducedMotion ? 'motion-reduce' : ''
      }`}
    >
      <Sidebar
        activeModule={activeModule}
        collapsed={preferences.sidebarCollapsed}
        displayName={activeDisplayName}
        accountEmail={currentUser?.email ?? null}
        accent={preferences.accent}
        onSelectModule={navigateToModule}
        onToggleCollapse={toggleSidebarCollapsed}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeModule={activeModule}
          accent={preferences.accent}
          onPrimaryAction={handleTopBarAction}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          id="workspace-main"
          className={`flex-1 px-4 pt-5 pb-24 md:px-6 md:pt-6 md:pb-10 ${
            preferences.density === 'compact' ? 'md:py-5' : 'md:py-7'
          }`}
        >
          {activeModule === 'dashboard' ? (
            <DashboardView
              displayName={activeDisplayName}
              density={preferences.density}
              accent={preferences.accent}
              onNavigate={navigateToModule}
              onLaunchIntelligence={handleLaunchIntelligence}
            />
          ) : activeModule === 'settings' ? (
            <SettingsView
              preferences={preferences}
              insforge={insforgeClient}
              runtimeConfig={runtimeConfig}
              currentUser={currentUser}
              onUpdatePreferences={updatePreferences}
              onAuthenticated={(user) => setCurrentUser(user)}
              onSignedOut={() => setCurrentUser(null)}
            />
          ) : (
            <ModuleFoundationView
              moduleId={activeModule}
              accent={preferences.accent}
              intelligenceDraft={intelligenceDraft}
              onClearIntelligenceDraft={() => setIntelligenceDraft('')}
              onNavigate={navigateToModule}
            />
          )}
        </main>
      </div>

      <MobileNav
        activeModule={activeModule}
        drawerOpen={mobileMenuOpen}
        accent={preferences.accent}
        onSelectModule={navigateToModule}
        onOpenDrawer={() => setMobileMenuOpen(true)}
        onCloseDrawer={() => setMobileMenuOpen(false)}
      />
    </div>
  );
}
