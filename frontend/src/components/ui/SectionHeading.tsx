import { clsx } from 'clsx';

interface SectionHeadingProps {
  title: string;
  description?: string | null;
  variant?: 'left-aligned' | 'split-intro';
  className?: string;
}

export function SectionHeading({
  title,
  description,
  variant = 'split-intro',
  className,
}: SectionHeadingProps) {
  if (variant === 'left-aligned') {
    return (
      <div className={clsx('mb-10 max-w-2xl space-y-3', className)}>
        <h2 className="font-display text-[length:var(--text-h2)] font-bold leading-[var(--leading-h2)] tracking-[var(--tracking-h2)] text-[var(--color-heading)]">
          {title}
        </h2>
        {description && (
          <p className="text-[length:var(--text-body)] leading-[var(--leading-body)] text-[var(--color-muted)]">
            {description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'mb-10 grid gap-4 border-b border-[var(--color-border)] pb-6 md:grid-cols-12 md:items-end',
        className
      )}
    >
      <h2 className="font-display text-[length:var(--text-h2)] font-bold leading-[var(--leading-h2)] tracking-[var(--tracking-h2)] text-[var(--color-heading)] md:col-span-6">
        {title}
      </h2>
      {description && (
        <p className="text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-muted)] md:col-span-6 md:max-w-lg md:justify-self-end md:text-right">
          {description}
        </p>
      )}
    </div>
  );
}
