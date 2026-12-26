import { ArrowUp } from '@phosphor-icons/react';

interface PublicFooterProps {
  displayName: string;
  isDemo?: boolean;
}

export function PublicFooter({ displayName, isDemo = false }: PublicFooterProps) {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)] py-8">
      <div className="portfolio-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]">
            {displayName}
          </p>
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
            {isDemo
              ? 'Bản thử nghiệm giao diện Public Portfolio — Toàn bộ nội dung và dự án đều là dữ liệu minh họa [DEMO].'
              : `© ${new Date().getFullYear()} ${displayName}. Creative Student Portfolio.`}
          </p>
        </div>

        <div className="flex items-center gap-5 text-[length:var(--text-xs)] text-[var(--color-muted)]">
          <a
            href="/admin/login"
            className="hover:text-[var(--color-primary)] transition-colors"
          >
            Owner Login
          </a>
          <a
            href="#hero"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[var(--color-body)] hover:text-[var(--color-primary)] transition-colors"
          >
            <span>Lên đầu trang</span>
            <ArrowUp size={14} weight="regular" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
