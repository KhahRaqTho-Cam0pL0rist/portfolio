import { useState } from 'react';
import { ArrowSquareOut, Play, VideoCamera } from '@phosphor-icons/react';
import { clsx } from 'clsx';
import { type MediaAsset } from '@/types/portfolio';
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

export function isSafeEmbedUrl(url?: string | null): url is string {
  if (!url) return false;
  return ALLOWED_EMBED_PREFIXES.some((prefix) => url.startsWith(prefix));
}

/**
 * Thumbnail-first video presentation:
 * - Never autoplays video with sound.
 * - Mounts iframe ONLY after explicit user interaction for allowlisted YouTube/Vimeo embed URLs.
 * - Renders a safe external destination card for Google Drive or non-embeddable links.
 */
export function VideoEmbedCard({
  media,
  title,
  aspectClassName = 'aspect-video',
  className,
  allowInlinePlay = true,
}: VideoEmbedCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const canEmbed =
    allowInlinePlay &&
    (media.provider === 'youtube' || media.provider === 'vimeo') &&
    isSafeEmbedUrl(media.embed_url);

  const posterSrc = media.thumbnail_url || media.url;

  if (canEmbed && isPlaying && media.embed_url) {
    return (
      <div
        className={clsx(
          'relative overflow-hidden bg-black rounded-[var(--radius-card)] border border-[var(--color-border)]',
          aspectClassName,
          className
        )}
      >
        <iframe
          src={media.embed_url}
          title={`Video: ${title}`}
          className="h-full w-full border-0"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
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
        imgClassName="transition-transform duration-[var(--duration-ui)] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
      />

      {/* Scrim for button legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
      />

      {canEmbed ? (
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
