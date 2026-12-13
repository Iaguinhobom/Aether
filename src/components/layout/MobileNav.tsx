import { MoreHorizontal, X } from 'lucide-react';
import {
  getMobileOverflowItems,
  getMobilePrimaryItems,
  NAVIGATION_ITEMS,
} from '../../lib/navigation';
import type { AccentPreference, NavModuleId } from '../../types/workspace';
import { MODULE_ICONS } from '../ui/ModuleIcons';

interface MobileNavProps {
  activeModule: NavModuleId;
  drawerOpen: boolean;
  accent: AccentPreference;
  onSelectModule: (id: NavModuleId) => void;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function MobileNav({
  activeModule,
  drawerOpen,
  accent,
  onSelectModule,
  onCloseDrawer,
  onOpenDrawer,
}: MobileNavProps) {
  const primaryItems = getMobilePrimaryItems();
  const overflowItems = getMobileOverflowItems();
  const isOverflowActive = overflowItems.some((item) => item.id === activeModule);
  const activeColor = accent === 'electric-blue' ? 'text-[#3B82F6]' : 'text-[#8B5CF6]';

  const handleSelect = (id: NavModuleId) => {
    onSelectModule(id);
    onCloseDrawer();
  };

  return (
    <>
      {/* Bottom navigation bar: 60px height + 52px top bar = 112px (< 15% of 844px mobile viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-[60px] items-center justify-around border-t border-white/[0.08] bg-[#0C0D12]/95 px-2 backdrop-blur-sm md:hidden"
      >
        {primaryItems.map((item) => {
          const Icon = MODULE_ICONS[item.id];
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? activeColor : 'text-[#A1A7B5] hover:text-[#F4F5F8]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap shrink-0">{item.shortLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenDrawer}
          aria-expanded={drawerOpen}
          aria-label="More workspace modules"
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
            isOverflowActive || drawerOpen ? activeColor : 'text-[#A1A7B5] hover:text-[#F4F5F8]'
          }`}
        >
          <MoreHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap shrink-0">More</span>
        </button>
      </nav>

      {/* Slide-over full workspace directory sheet for mobile */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/70 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="All workspace modules"
        >
          <div className="w-full rounded-t-2xl border-t border-white/[0.1] bg-[#111318] px-4 pt-4 pb-6">
            <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#F4F5F8]">
                  AETHER Modules
                </h2>
                <p className="text-xs text-[#6E7585]">Select a workspace surface</p>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close workspace menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#161922] text-[#A1A7B5] hover:text-[#F4F5F8] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = MODULE_ICONS[item.id];
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#8B5CF6]/40 bg-[#161922] text-[#F4F5F8]'
                        : 'border-white/[0.07] bg-[#0C0D12] text-[#A1A7B5] hover:text-[#F4F5F8]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isActive ? activeColor : 'text-[#6E7585]'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate whitespace-nowrap shrink-0">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
