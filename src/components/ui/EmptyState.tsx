import type { LucideIcon } from 'lucide-react';
import type { AccentPreference } from '../../types/workspace';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  meta?: string;
  actionLabel?: string;
  onAction?: () => void;
  accent?: AccentPreference;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  meta,
  actionLabel,
  onAction,
  accent = 'violet',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start justify-center px-5 py-7 text-left">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#161922] text-[#A1A7B5]">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <h3 className="font-display text-sm font-medium tracking-normal text-[#F4F5F8]">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#A1A7B5]">{description}</p>
      {meta ? <p className="mt-2 text-xs text-[#6E7585]">{meta}</p> : null}
      {actionLabel && onAction ? (
        <div className="mt-4">
          <Button variant="secondary" accent={accent} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
