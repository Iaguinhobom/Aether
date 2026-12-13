import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { getInitials, NAVIGATION_ITEMS } from '../../lib/navigation';
import type { AccentPreference, NavModuleId } from '../../types/workspace';
import { MODULE_ICONS } from '../ui/ModuleIcons';

interface SidebarProps {
  activeModule: NavModuleId;
  collapsed: boolean;
  displayName: string;
  accountEmail?: string | null;
  accent: AccentPreference;
  onSelectModule: (id: NavModuleId) => void;
  onToggleCollapse: () => void;
}

export function Sidebar({
  activeModule,
  collapsed,
  displayName,
  accountEmail,
  accent,
  onSelectModule,
  onToggleCollapse,
}: SidebarProps) {
  const activeIconColor = accent === 'electric-blue' ? 'text-[#3B82F6]' : 'text-[#8B5CF6]';

  return (
    <aside
      aria-label="Workspace navigation"
      className={`hidden md:flex md:flex-col md:shrink-0 border-r border-white/[0.08] bg-[#0C0D12] transition-[width] duration-150 ease-out ${
        collapsed ? 'md:w-[68px]' : 'md:w-[240px]'
      }`}
    >
      {/* Brand header */}
      <div
        className={`flex h-14 items-center border-b border-white/[0.07] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectModule('dashboard')}
          aria-label="AETHER Dashboard"
          className="flex items-center gap-2.5 rounded-md py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/[0.12] bg-gradient-to-br from-[#7C3AED]/25 via-[#161922] to-[#3B82F6]/20"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-[#F4F5F8]" fill="none">
              <path
                d="M10 3L16.5 16H13.4L10 8.8L6.6 16H3.5L10 3Z"
                fill="currentColor"
              />
              <path d="M7.2 13.2H12.8" stroke="#8B5CF6" strokeWidth="1.4" />
            </svg>
          </span>
          {!collapsed ? (
            <span className="font-display text-sm font-semibold tracking-[0.08em] text-[#F4F5F8] whitespace-nowrap shrink-0">
              AETHER
            </span>
          ) : null}
        </button>

        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            aria-expanded={!collapsed}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#6E7585] transition-colors hover:bg-white/[0.05] hover:text-[#F4F5F8] focus-visible:outline-2 focus-visible:outline-[#8B5CF6] cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Expand button when collapsed */}
      {collapsed ? (
        <div className="flex justify-center border-b border-white/[0.06] py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            aria-expanded={!collapsed}
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#A1A7B5] transition-colors hover:bg-white/[0.05] hover:text-[#F4F5F8] focus-visible:outline-2 focus-visible:outline-[#8B5CF6] cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Primary navigation links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = MODULE_ICONS[item.id];
          const isActive = activeModule === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              className={`group flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#8B5CF6] cursor-pointer ${
                collapsed ? 'justify-center px-0' : ''
              } ${
                isActive
                  ? 'bg-[#161922] text-[#F4F5F8] border border-white/[0.12]'
                  : 'border border-transparent text-[#A1A7B5] hover:bg-white/[0.04] hover:text-[#F4F5F8]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? activeIconColor : 'text-[#6E7585] group-hover:text-[#A1A7B5]'
                }`}
                aria-hidden="true"
              />
              {!collapsed ? (
                <span className="truncate whitespace-nowrap shrink-0">{item.label}</span>
              ) : (
                <span className="sr-only">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Workspace identity footer */}
      <div className="border-t border-white/[0.07] p-2.5">
        <button
          type="button"
          onClick={() => onSelectModule('settings')}
          aria-label={`Workspace preferences for ${displayName}`}
          className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#8B5CF6] cursor-pointer ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/[0.1] bg-[#161922] font-mono text-[11px] font-medium text-[#F4F5F8]">
            {getInitials(displayName)}
          </span>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[#F4F5F8]">{displayName}</p>
              <p className="truncate text-[11px] text-[#6E7585]">
                {accountEmail || 'Local Workspace'}
              </p>
            </div>
          ) : null}
        </button>
      </div>
    </aside>
  );
}
