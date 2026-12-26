import { useState } from 'react';
import { ArrowSquareOut, Play, VideoCamera } from '@phosphor-icons/react';
import { clsx } from 'clsx';
import { type MediaAsset } from '@/types/portfolio';
import { resolveMediaPosterUrl } from '@/utils/video';
import { MediaImage } from './MediaImage';

interface VideoEmbedCardProps {
  media: MediaAsset;
  title: string;
  aspectClassName?: string;
  className?: string;
  allowInlinePlay?: boolean;
}

const ALLOWED_EMBED_PREFIXES = [
  'https://www.youtube-nocookie.com/embed/',
  'https://www.youtube.com/embed/',
  'https://player.vimeo.com/video/',
];

const GDRIVE_PREVIEW_RE = /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]{15,80}\/preview$/;

export function isSafeEmbedUrl(url?: string | null): url is string {
  if (!url) return false;
  return (
    ALLOWED_EMBED_PREFIXES.some((prefix) => url.startsWith(prefix)) ||
    GDRIVE_PREVIEW_RE.test(url)
  );
}

/**
 * Thumbnail-first video presentation:
 * - Never autoplays video with sound.
 * - Mounts iframe ONLY after explicit user interaction for allowlisted YouTube/Vimeo/Google Drive embed URLs.
 * - Renders a safe external destination card for non-embeddable links.
 */
export function VideoEmbedCard({
  media,
  title,
  aspectClassName = 'aspect-video',
  className,
  allowInlinePlay = true,
}: VideoEmbedCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const resolvedEmbedUrl =
    media.embed_url ||
    (media.provider === 'google_drive' && media.provider_media_id
      ? `https://drive.google.com/file/d/${media.provider_media_id}/preview`
      : null);

  const canEmbed =
    allowInlinePlay &&
    (media.provider === 'youtube' ||
      media.provider === 'vimeo' ||
      media.provider === 'google_drive') &&
    isSafeEmbedUrl(resolvedEmbedUrl);

  const posterSrc = resolveMediaPosterUrl(media);

  if (canEmbed && isPlaying && resolvedEmbedUrl) {
    const isDrive = media.provider === 'google_drive';
    return (
      <div
        className={clsx(
          'overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-black',
          className
        )}
      >
        <div
          className={clsx(
            'relative w-full overflow-hidden bg-black',
            isDrive ? 'aspect-video min-h-[280px] sm:min-h-[420px]' : aspectClassName
          )}
        >
          <iframe
            src={resolvedEmbedUrl}
            title={`Video: ${title}`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        {isDrive && media.external_url && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
              <VideoCamera size={13} aria-hidden="true" />
              Google Drive Preview
            </span>
            <a
              href={media.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[length:var(--text-xs)] font-medium text-[var(--color-primary)] hover:underline"
            >
              <span>Mở trên Google Drive</span>
              <ArrowSquareOut size={13} weight="regular" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-soft)]',
        aspectClassName,
        className
      )}
    >
      <MediaImage
        src={posterSrc}
        alt={media.alt_text || `Ảnh đại diện video ${title}`}
        aspectClassName="h-full w-full"
        fallbackLabel={media.provider === 'google_drive' ? 'Google Drive' : 'Chưa có hình ảnh'}
        imgClassName="transition-transform duration-[var(--duration-ui)] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
      />

      {/* Scrim for button legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
      />

      {canEmbed && media.provider === 'google_drive' ? (
        <>
          {/* Mobile (< md): open directly in Google Drive app/tab because Drive's /preview iframe clips on narrow screens */}
          {media.external_url && (
            <a
              href={media.external_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Mở trên Google Drive: ${title}`}
              className="md:hidden absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-white cursor-pointer"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-surface)]/95 text-[var(--color-heading)] shadow-lg">
                <ArrowSquareOut size={22} weight="regular" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-black/75 px-3.5 py-1 text-[length:var(--text-xs)] font-medium">
                Mở xem trên Google Drive
              </span>
            </a>
          )}
          {/* Desktop (>= md): inline Drive preview iframe */}
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label={`Phát video: ${title}`}
            className="hidden md:flex absolute inset-0 items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-surface)]/95 text-[var(--color-heading)] shadow-lg transition-transform duration-[var(--duration-quick)] ease-[var(--ease-out-expo)] group-hover:scale-105">
              <Play size={22} weight="fill" className="translate-x-0.5" aria-hidden="true" />
            </span>
          </button>
        </>
      ) : canEmbed ? (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Phát video: ${title}`}
          className="absolute inset-0 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-surface)]/95 text-[var(--color-heading)] shadow-lg transition-transform duration-[var(--duration-quick)] ease-[var(--ease-out-expo)] group-hover:scale-105">
            <Play size={22} weight="fill" className="translate-x-0.5" aria-hidden="true" />
          </span>
        </button>
      ) : (
        media.external_url && (
          <a
            href={media.external_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Mở video ngoài: ${title}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white cursor-pointer"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-surface)]/95 text-[var(--color-heading)] shadow-lg transition-transform duration-[var(--duration-quick)] group-hover:scale-105">
              <ArrowSquareOut size={22} weight="regular" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-black/70 px-3 py-1 text-[length:var(--text-xs)] font-medium">
              {media.provider === 'google_drive' ? 'Mở trên Google Drive' : 'Mở liên kết video'}
            </span>
          </a>
        )
      )}

      {/* Provider indicator chip */}
      <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-black/70 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.06em] text-white">
        <VideoCamera size={14} weight="regular" aria-hidden="true" />
        {media.provider === 'youtube'
          ? 'YouTube'
          : media.provider === 'vimeo'
            ? 'Vimeo'
            : media.provider === 'google_drive'
              ? 'Google Drive'
              : 'Video'}
      </span>
    </div>
  );
}
