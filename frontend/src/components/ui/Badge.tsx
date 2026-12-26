import { type ReactNode } from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: ReactNode;
  variant?: 'neutral' | 'accent' | 'outline' | 'demo';
  className?: string;
}

const badgeStyles = {
  neutral: 'bg-[var(--color-surface-soft)] text-[var(--color-heading)] border border-[var(--color-border)]',
  accent: 'bg-[color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary-hover)] border border-[color-mix(in_srgb,var(--color-primary)_24%,transparent)]',
  outline: 'bg-transparent text-[var(--color-muted)] border border-[var(--color-border)]',
  demo: 'bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning)] border border-[color-mix(in_srgb,var(--color-status-warning)_30%,transparent)]',
};

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-[length:var(--text-xs)] font-medium leading-none tracking-[0.02em]',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
