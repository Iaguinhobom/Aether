import { Menu } from 'lucide-react';
import { getNavigationItem } from '../../lib/navigation';
import type { AccentPreference, NavModuleId } from '../../types/workspace';
import { Button } from '../ui/Button';

interface TopBarProps {
  activeModule: NavModuleId;
  accent: AccentPreference;
  onPrimaryAction: () => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  activeModule,
  accent,
  onPrimaryAction,
  onOpenMobileMenu,
}: TopBarProps) {
  const current = getNavigationItem(activeModule);

  return (
    <header className="sticky top-0 z-30 flex h-13 md:h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090D]/95 px-4 backdrop-blur-sm md:px-6">
      {/* Zone 1: Mobile brand + contextual breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open workspace menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#111318] text-[#A1A7B5] transition-colors hover:text-[#F4F5F8] focus-visible:outline-2 focus-visible:outline-[#8B5CF6] md:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span className="font-display font-semibold tracking-[0.06em] text-[#A1A7B5] whitespace-nowrap shrink-0 md:hidden">
            AETHER
          </span>
          <span className="text-[#6E7585] md:hidden" aria-hidden="true">
            /
          </span>
          <span className="hidden text-[#6E7585] whitespace-nowrap shrink-0 md:inline">
            Workspace
          </span>
          <span className="hidden text-[#6E7585] md:inline" aria-hidden="true">
            /
          </span>
          <h1 className="truncate font-display text-sm font-semibold text-[#F4F5F8]">
            {current.label}
          </h1>
        </div>
      </div>

      {/* Zone 2: Single primary contextual action */}
      <div className="flex shrink-0 items-center">
        <Button
          variant={activeModule === 'dashboard' ? 'primary' : 'secondary'}
          accent={accent}
          onClick={onPrimaryAction}
        >
          {current.primaryActionLabel}
        </Button>
      </div>
    </header>
  );
}
