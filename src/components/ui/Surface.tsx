import type { ReactNode } from 'react';

interface SurfaceProps {
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'article';
}

export function Surface({ children, className = '', as: Component = 'section' }: SurfaceProps) {
  return (
    <Component
      className={`rounded-xl border border-white/[0.08] bg-[#111318] ${className}`.trim()}
    >
      {children}
    </Component>
  );
}

interface SectionHeaderProps {
  title: string;
  meta?: string;
  action?: ReactNode;
}

export function SectionHeader({ title, meta, action }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
      <div className="min-w-0">
        <h2 className="font-display text-sm font-semibold text-[#F4F5F8]">{title}</h2>
        {meta ? <p className="mt-0.5 text-xs text-[#6E7585]">{meta}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
