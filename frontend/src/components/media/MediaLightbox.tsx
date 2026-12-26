import { useEffect } from 'react';
import { CaretLeft, CaretRight, X } from '@phosphor-icons/react';
import { type ProjectMediaItem } from '@/types/portfolio';

interface MediaLightboxProps {
  items: ProjectMediaItem[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function MediaLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: MediaLightboxProps) {
  const current = items[activeIndex];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (event.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem bộ ảnh dự án"
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/88 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-5xl flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-white">
          <span className="tabular-nums text-[length:var(--text-sm)] text-white/80">
            {activeIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp xem ảnh"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X size={20} weight="regular" aria-hidden="true" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-black">
          <img
            src={current.media_asset.url}
            alt={current.media_asset.alt_text || current.caption || 'Hình ảnh dự án'}
            className="max-h-[75vh] w-full object-contain"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Ảnh trước"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 cursor-pointer"
              >
                <CaretLeft size={22} weight="regular" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 cursor-pointer"
              >
                <CaretRight size={22} weight="regular" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {current.caption && (
          <p className="text-center text-[length:var(--text-sm)] text-white/85">{current.caption}</p>
        )}
      </div>
    </div>
  );
}
