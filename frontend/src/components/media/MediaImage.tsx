import { useEffect, useMemo, useState } from 'react';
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

const YT_THUMB_RE = /^https?:\/\/img\.youtube\.com\/vi\/([a-zA-Z0-9_-]{11})\/(hqdefault|sddefault|maxresdefault)\.jpg$/i;
const GDRIVE_THUMB_RE = /^https?:\/\/drive\.google\.com\/thumbnail\?id=([a-zA-Z0-9_-]{15,80})/i;

function buildImageCandidates(src?: string | null): string[] {
  if (!src) return [];
  const trimmed = src.trim();
  if (!trimmed) return [];

  // Upgrade YouTube thumbnails to 1280x720 HD first, with graceful fallback
  const ytMatch = trimmed.match(YT_THUMB_RE);
  if (ytMatch) {
    const videoId = ytMatch[1];
    return [
      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    ];
  }

  // Google Drive thumbnails: try Google CDN direct image first, then drive thumbnail endpoint
  const gdriveMatch = trimmed.match(GDRIVE_THUMB_RE);
  if (gdriveMatch) {
    const fileId = gdriveMatch[1];
    return [
      `https://lh3.googleusercontent.com/d/${fileId}=w1280`,
      `https://drive.google.com/thumbnail?id=${fileId}&sz=w1280`,
    ];
  }

  // Deliver Cloudinary images at maximum visual quality (no downscaling) + modern format
  if (
    trimmed.includes('res.cloudinary.com/') &&
    trimmed.includes('/image/upload/') &&
    !trimmed.includes('/image/upload/f_') &&
    !trimmed.includes('/image/upload/q_')
  ) {
    return [trimmed.replace('/image/upload/', '/image/upload/f_auto,q_auto:best/'), trimmed];
  }

  return [trimmed];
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
  const candidates = useMemo(() => buildImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  const activeSrc = candidates[candidateIdx];

  const tryNextCandidate = () => {
    setCandidateIdx((prev) => prev + 1);
  };

  if (!activeSrc) {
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
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={tryNextCandidate}
        onLoad={(e) => {
          // YouTube returns a 120x90 grey placeholder when maxresdefault/sddefault is missing
          if (
            activeSrc.includes('img.youtube.com/vi/') &&
            !activeSrc.endsWith('/hqdefault.jpg') &&
            e.currentTarget.naturalWidth <= 120
          ) {
            tryNextCandidate();
          }
        }}
        style={focalPoint ? { objectPosition: focalPoint } : undefined}
        className={clsx('h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
}
