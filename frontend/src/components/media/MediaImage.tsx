import { useState } from 'react';
import { Image as ImageIcon } from '@phosphor-icons/react';
import { clsx } from 'clsx';

interface MediaImageProps {
  src?: string | null;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imgClassName?: string;
  focalPoint?: string | null;
  priority?: boolean;
  fallbackLabel?: string;
}

export function MediaImage({
  src,
  alt,
  aspectClassName = 'aspect-video',
  className,
  imgClassName,
  focalPoint,
  priority = false,
  fallbackLabel = 'Chưa có hình ảnh',
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={clsx(
          'relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-[var(--color-surface-soft)] text-[var(--color-muted)] border border-[var(--color-border)]',
          aspectClassName,
          className
        )}
        role="img"
        aria-label={alt || fallbackLabel}
      >
        <ImageIcon size={28} weight="regular" aria-hidden="true" />
        <span className="text-[length:var(--text-xs)]">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'relative overflow-hidden bg-[var(--color-surface-soft)]',
        aspectClassName,
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        style={focalPoint ? { objectPosition: focalPoint } : undefined}
        className={clsx('h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
}
