import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-5 text-center">
      <p className="font-display text-[length:var(--text-xs)] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
        404 — Không tìm thấy trang
      </p>
      <h1 className="mt-3 font-display text-[length:var(--text-h1)] font-extrabold text-[var(--color-heading)]">
        Nội dung không tồn tại hoặc chưa được công khai
      </h1>
      <p className="mt-3 max-w-md text-[length:var(--text-body)] text-[var(--color-muted)]">
        Đường dẫn bạn truy cập không khả dụng. Hãy quay lại trang Portfolio chính để xem các dự án đã phát hành.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-[length:var(--text-sm)] font-medium text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        <ArrowLeft size={16} weight="regular" aria-hidden="true" />
        <span>Về trang Portfolio</span>
      </Link>
    </div>
  );
}
