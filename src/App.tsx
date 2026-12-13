import { useEffect, useState } from 'react';
import { MobileNav } from './components/layout/MobileNav';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardView } from './components/views/DashboardView';
import { ModuleFoundationView } from './components/views/ModuleFoundationView';
import { SettingsView } from './components/views/SettingsView';
import { getNavigationItem, resolveModuleFromPath } from './lib/navigation';
import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from './lib/preferences';
import type { NavModuleId, WorkspacePreferences } from './types/workspace';

export default function App() {
  const [activeModule, setActiveModule] = useState<NavModuleId>(() =>
    typeof window !== 'undefined' ? resolveModuleFromPath(window.location.pathname) : 'dashboard',
  );
  const [preferences, setPreferences] = useState<WorkspacePreferences>(() => loadPreferences());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [intelligenceDraft, setIntelligenceDraft] = useState('');

  useEffect(() => {
    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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

  return (
    <div
      className={`flex min-h-screen bg-[#09090D] text-[#F4F5F8] ${
        preferences.reducedMotion ? 'motion-reduce' : ''
      }`}
    >
      <Sidebar
        activeModule={activeModule}
        collapsed={preferences.sidebarCollapsed}
        displayName={preferences.displayName}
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
              displayName={preferences.displayName}
              density={preferences.density}
              accent={preferences.accent}
              onNavigate={navigateToModule}
              onLaunchIntelligence={handleLaunchIntelligence}
            />
          ) : activeModule === 'settings' ? (
            <SettingsView
              preferences={preferences}
              onUpdatePreferences={updatePreferences}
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
