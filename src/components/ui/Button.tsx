import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { AccentPreference } from '../../types/workspace';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  accent?: AccentPreference;
  children: ReactNode;
}

export function Button({
  variant = 'secondary',
  accent = 'violet',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer';

  const primaryClass =
    accent === 'electric-blue'
      ? 'bg-[#2563EB] text-white hover:bg-[#3B82F6] border border-[#3B82F6]/40'
      : 'bg-[#7C3AED] text-white hover:bg-[#8B5CF6] border border-[#8B5CF6]/40';

  const variants: Record<ButtonVariant, string> = {
    primary: primaryClass,
    secondary:
      'bg-[#161922] text-[#F4F5F8] border border-white/[0.1] hover:bg-[#1C202B] hover:border-white/[0.16]',
    ghost:
      'bg-transparent text-[#A1A7B5] border border-transparent hover:bg-white/[0.05] hover:text-[#F4F5F8]',
  };

  return (
    <button type={type} className={`${base} ${variants[variant]} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
